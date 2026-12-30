import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { CompanyIntelligenceReport, DisplayUnit } from '../../domain/types';
import { formatFyLabel, formatInrAmount, formatPercent } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import { EndpointCagr } from './EndpointCagr';
import { FinancialInterpretation } from './FinancialInterpretation';
import { ReportedProfitMarginAnalysis } from './ReportedProfitMarginAnalysis';
import { RevenueBridge } from './RevenueBridge';
import { SelectedFyAggregate } from './SelectedFyAggregate';
import { YearOverYearAnalysis } from './YearOverYearAnalysis';

export interface ExpandedFinancialAnalysisProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

export function ExpandedFinancialAnalysis({
  report,
  displayUnit,
}: ExpandedFinancialAnalysisProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      aria-labelledby="expanded-financial-analysis-heading"
      className="rounded-xl border border-line bg-card shadow-xs"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="expanded-financial-analysis-content"
        className="flex w-full flex-col items-start gap-3 p-5 text-left sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-7"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Deep Dive
          </p>
          <h2
            id="expanded-financial-analysis-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Expanded Financial Analysis
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {isOpen
              ? 'Full trajectory comparison, valid YoY periods, margin analysis, selected-FY aggregate, two-year bridge, reference-only endpoint CAGRs, and interpretation.'
              : `Expand to inspect the full FY trajectory table, valid YoY comparisons, Reported profit margin analysis, ${report.expandedMetrics.selectedFysSummary.label}, two-year revenue bridge, reference-only endpoint CAGRs, and limitations.`}
          </p>
        </div>

        <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-navy">
          <span>{isOpen ? 'Collapse' : 'Expand'}</span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen ? (
        <div
          id="expanded-financial-analysis-content"
          className="space-y-8 border-t border-line p-5 sm:p-7"
        >
          {/* 1. Revenue and reported-profit trajectory */}
          <div className="space-y-3" data-testid="trajectory-analysis">
            <div>
              <h3 className="text-sm font-semibold text-ink">
                1. Revenue and Reported profit trajectory
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Normalized figures in{' '}
                {displayUnit === 'crores' ? '₹ Crores' : '₹ Lakhs'} alongside official source
                records. Missing years are never displayed as zero, and S1239 retains its official
                lakhs unit flagged as a potential scale anomaly.
              </p>
            </div>

            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    <th className="sticky left-0 bg-surface px-3 py-2 font-semibold">FY</th>
                    <th className="px-3 py-2 font-semibold">Revenue</th>
                    <th className="px-3 py-2 font-semibold">Reported profit</th>
                    <th className="px-3 py-2 font-semibold">Margin (calc.)</th>
                    <th className="px-3 py-2 font-semibold">Source</th>
                    <th className="px-3 py-2 font-semibold">Status &amp; context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.yearSummaries.map((summary) => {
                    const accounts = summary.activeAccount?.accounts;
                    const isFirst = summary.tags.includes('first_reported_fy');
                    const isRevised = summary.tags.includes('revised');
                    const isScaleAnomaly = summary.eligibility.triggeringRuleIds.includes(
                      'SCALE_OUTLIER_UNIT_CHECK',
                    );
                    const isNegProfit =
                      accounts !== undefined && accounts.reportedProfitInr < 0;

                    return (
                      <tr
                        key={`traj-${summary.fy}`}
                        className={
                          isScaleAnomaly
                            ? 'bg-anomaly-bg/35'
                            : !summary.hasAccounts
                              ? 'bg-surface/60'
                              : 'bg-card'
                        }
                      >
                        <td className="sticky left-0 bg-inherit px-3 py-2.5 font-medium text-ink">
                          {formatFyLabel(summary.fy)}
                          {isFirst ? (
                            <span className="block text-[10px] font-normal text-ink-muted">
                              First reported FY
                            </span>
                          ) : null}
                          {isRevised ? (
                            <span className="block text-[10px] font-normal text-ink-muted">
                              Revised active version
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums text-ink">
                          {!summary.hasAccounts || !accounts ? (
                            <span className="text-ink-muted">Missing</span>
                          ) : (
                            <>
                              <span className="font-medium">
                                {formatInrAmount(accounts.revenueInr, displayUnit)}
                              </span>
                              {isScaleAnomaly ? (
                                <span className="block text-[10px] text-anomaly">
                                  Official: {accounts.rawRevenue} {accounts.rawUnit}
                                </span>
                              ) : null}
                            </>
                          )}
                        </td>
                        <td
                          className={`px-3 py-2.5 tabular-nums ${
                            !summary.hasAccounts || !accounts
                              ? 'text-ink-muted'
                              : isNegProfit
                                ? 'font-medium text-conflict'
                                : 'text-ink'
                          }`}
                        >
                          {!summary.hasAccounts || !accounts ? (
                            'Missing'
                          ) : (
                            <>
                              <span>
                                {formatInrAmount(accounts.reportedProfitInr, displayUnit)}
                              </span>
                              {isScaleAnomaly ? (
                                <span className="block text-[10px] text-anomaly">
                                  Official: {accounts.rawReportedProfit} {accounts.rawUnit}
                                </span>
                              ) : null}
                            </>
                          )}
                        </td>
                        <td
                          className={`px-3 py-2.5 tabular-nums ${
                            isNegProfit ? 'text-conflict' : 'text-ink'
                          }`}
                        >
                          {!summary.hasAccounts
                            ? '—'
                            : (formatPercent(summary.reportedProfitMarginPct?.value ?? null) ??
                              'N/M')}
                        </td>
                        <td className="px-3 py-2.5 text-ink-muted">
                          {summary.activeAccount ? summary.activeAccount.raw.id : '—'}
                          {summary.supersededAccounts.length > 0 ? (
                            <span className="block text-[10px]">
                              (supersedes{' '}
                              {summary.supersededAccounts.map((s) => s.raw.id).join(', ')})
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <EvidenceBadge
                              level={summary.evidenceLevel}
                              {...(summary.subKind ? { subKind: summary.subKind } : {})}
                              compact
                            />
                            {isScaleAnomaly ? (
                              <span className="text-[10px] text-anomaly">
                                Potential scale anomaly — excluded from reliable comparisons
                              </span>
                            ) : !summary.hasAccounts ? (
                              <span className="text-[10px] text-ink-muted">
                                Not treated as zero
                              </span>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <YearOverYearAnalysis report={report} />
          <ReportedProfitMarginAnalysis report={report} />
          <SelectedFyAggregate report={report} displayUnit={displayUnit} />
          <RevenueBridge report={report} displayUnit={displayUnit} />
          <EndpointCagr report={report} />
          <FinancialInterpretation report={report} />
        </div>
      ) : null}
    </section>
  );
}
