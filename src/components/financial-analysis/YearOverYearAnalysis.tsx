import type { CompanyIntelligenceReport } from '../../domain/types';
import { formatFyLabel, formatPercent } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import { ProvenanceBlock } from './ProvenanceBlock';

export interface YearOverYearAnalysisProps {
  readonly report: CompanyIntelligenceReport;
}

export function YearOverYearAnalysis({ report }: YearOverYearAnalysisProps) {
  const latestEligibleFy =
    [...report.yearSummaries].reverse().find((s) => s.eligibility.status === 'eligible')?.fy ??
    null;

  return (
    <div className="space-y-3" data-testid="yoy-analysis">
      <div>
        <h3 className="text-sm font-semibold text-ink">2. Year-over-year comparisons</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          Calculated only between adjacent financial years where both Accounts filings are eligible.
          Missing financial years and scale-anomaly records are never bridged as consecutive YoY
          growth.
        </p>
      </div>

      <div className="space-y-2.5">
        {report.yearSummaries.map((summary, index) => {
          const prev = index > 0 ? report.yearSummaries[index - 1] : undefined;
          if (!prev) {
            return (
              <div
                key={`yoy-${summary.fy}`}
                className="rounded-lg border border-line bg-surface/60 px-3.5 py-2.5 text-xs text-ink-muted"
              >
                <span className="font-medium text-ink">{formatFyLabel(summary.fy)}:</span>{' '}
                No prior reported financial year available for YoY comparison.
              </div>
            );
          }

          const periodLabel = `${formatFyLabel(prev.fy)}${prev.tags.includes('revised') ? ' (revised)' : ''} → ${formatFyLabel(summary.fy)}${summary.tags.includes('revised') ? ' (revised)' : ''}`;

          if (!summary.yoyRevenuePct || !summary.yoyReportedProfitPct) {
            let reason = 'Comparison unavailable.';
            if (!prev.hasAccounts) {
              reason = `Unavailable — prior year ${formatFyLabel(prev.fy)} Accounts filing is missing (never treated as zero).`;
            } else if (!summary.hasAccounts) {
              reason = `Unavailable — ${formatFyLabel(summary.fy)} Accounts filing is missing (never treated as zero).`;
            } else if (prev.eligibility.status === 'excluded') {
              reason = `Unavailable — prior year ${formatFyLabel(prev.fy)} is excluded (${prev.eligibility.reason})`;
            } else if (summary.eligibility.status === 'excluded') {
              reason = `Unavailable — ${formatFyLabel(summary.fy)} is excluded (${summary.eligibility.reason})`;
            }

            return (
              <div
                key={`yoy-${summary.fy}`}
                className="rounded-lg border border-dashed border-slate-300 bg-surface/60 px-3.5 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-ink">{periodLabel}</span>
                  <EvidenceBadge
                    level={
                      !summary.hasAccounts || !prev.hasAccounts
                        ? 'missing_conflicting'
                        : 'potential_anomaly'
                    }
                    {...(!summary.hasAccounts || !prev.hasAccounts
                      ? { subKind: 'missing' as const }
                      : {})}
                    compact
                  />
                </div>
                <p className="mt-1 text-ink-muted">{reason}</p>
              </div>
            );
          }

          const revVal = formatPercent(summary.yoyRevenuePct.value, { showPlus: true });
          const profVal = formatPercent(summary.yoyReportedProfitPct.value, { showPlus: true });
          const isNotLatestNote =
            latestEligibleFy !== null &&
            summary.fy !== latestEligibleFy &&
            summary.yoyRevenuePct.provenance.recordIds.join(',') ===
              report.headlineMetrics.lastVerifiedConsecutiveYoyRevenuePct.provenance.recordIds.join(
                ',',
              );

          return (
            <article
              key={`yoy-${summary.fy}`}
              className="rounded-lg border border-line bg-surface/40 p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{periodLabel}</p>
                  {prev.tags.includes('first_reported_fy') ? (
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      Base year is the first reported financial year; exact accounting period start
                      is not supplied.
                    </p>
                  ) : null}
                  {isNotLatestNote ? (
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      Most recent verified consecutive revenue YoY — this is not{' '}
                      {formatFyLabel(latestEligibleFy)} YoY.
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <EvidenceBadge level={summary.yoyRevenuePct.evidenceLevel} compact />
                  <span className="inline-flex items-center rounded-full border border-line bg-card px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                    Derived metric
                  </span>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded bg-card px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wide text-ink-muted">
                    Revenue YoY
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-ink">
                    {revVal ?? 'Not meaningful'}
                  </span>
                </div>
                <div className="rounded bg-card px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wide text-ink-muted">
                    Reported profit YoY
                  </span>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      summary.yoyReportedProfitPct.value !== null &&
                      summary.yoyReportedProfitPct.value < 0
                        ? 'text-conflict'
                        : 'text-ink'
                    }`}
                  >
                    {profVal ?? 'Not meaningful'}
                  </span>
                  {summary.yoyReportedProfitPct.notMeaningfulReason ? (
                    <span className="mt-0.5 block text-[10px] text-ink-muted">
                      {summary.yoyReportedProfitPct.notMeaningfulReason}
                    </span>
                  ) : null}
                </div>
              </div>

              <ProvenanceBlock provenance={summary.yoyRevenuePct.provenance} />
            </article>
          );
        })}
      </div>
    </div>
  );
}
