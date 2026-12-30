import type { CompanyIntelligenceReport } from '../../domain/types';
import { formatFyLabel, formatPercent } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';

export interface ReportedProfitMarginAnalysisProps {
  readonly report: CompanyIntelligenceReport;
}

export function ReportedProfitMarginAnalysis({ report }: ReportedProfitMarginAnalysisProps) {
  return (
    <div className="space-y-3" data-testid="margin-analysis">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-ink">3. Reported profit margin analysis</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Derived as <code>Reported profit ÷ Revenue × 100</code>. The supplied filings do not
            establish whether Reported profit represents PAT, PBT, EBITDA, or another profit
            measure — this is not labelled net profit margin, operating margin, or EBITDA margin.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
          Derived metric
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[520px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-[0.06em] text-ink-muted">
              <th className="sticky left-0 bg-surface px-3 py-2 font-semibold">FY</th>
              <th className="px-3 py-2 font-semibold">Reported profit margin</th>
              <th className="px-3 py-2 font-semibold">Source</th>
              <th className="px-3 py-2 font-semibold">Evidence / note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {report.yearSummaries.map((summary) => {
              const margin = summary.reportedProfitMarginPct;
              const formatted = margin ? formatPercent(margin.value) : null;
              const isNegative = margin?.value !== null && margin?.value !== undefined && margin.value < 0;
              const isScaleAnomaly = summary.eligibility.triggeringRuleIds.includes(
                'SCALE_OUTLIER_UNIT_CHECK',
              );

                  return (
                    <tr
                      key={`margin-${summary.fy}`}
                      className={isScaleAnomaly ? 'bg-anomaly-bg/35' : 'bg-card'}
                    >
                      <td className="sticky left-0 bg-inherit px-3 py-2.5 font-medium text-ink">
                        {formatFyLabel(summary.fy)}
                        {summary.tags.includes('revised') ? (
                          <span className="ml-1 text-[10px] text-ink-muted">(revised)</span>
                        ) : null}
                      </td>
                      <td
                        className={`px-3 py-2.5 font-semibold tabular-nums ${
                          !summary.hasAccounts
                            ? 'font-normal text-ink-muted'
                            : isScaleAnomaly
                              ? 'text-anomaly'
                              : isNegative
                                ? 'text-conflict'
                                : 'text-ink'
                        }`}
                      >
                        {!summary.hasAccounts
                          ? 'Missing (gap)'
                          : isScaleAnomaly && formatted
                            ? (
                              <>
                                <span>{formatted}</span>
                                <span className="block text-[10px] font-normal text-anomaly">
                                  Qualified ratio only
                                </span>
                              </>
                            )
                            : (formatted ?? 'Not meaningful')}
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">
                        {summary.activeAccount ? summary.activeAccount.raw.id : '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <EvidenceBadge
                            level={summary.evidenceLevel}
                            {...(summary.subKind ? { subKind: summary.subKind } : {})}
                            compact
                          />
                          {isScaleAnomaly ? (
                            <span className="text-[11px] text-anomaly">
                              Mathematical ratio only — official revenue and Reported profit scale
                              remains unresolved; excluded from continuous trend line.
                            </span>
                          ) : !summary.hasAccounts ? (
                            <span className="text-[11px] text-ink-muted">Not treated as 0%</span>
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
  );
}
