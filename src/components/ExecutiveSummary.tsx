import type { CompanyIntelligenceReport, DisplayUnit } from '../domain/types';
import { buildExecutiveSummary } from '../utils/summary';
import { EvidenceBadge } from './EvidenceBadge';

export interface ExecutiveSummaryProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

export function ExecutiveSummary({ report, displayUnit }: ExecutiveSummaryProps) {
  const summary = buildExecutiveSummary(report, displayUnit);

  return (
    <section
      aria-labelledby="executive-summary-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Executive Summary
          </p>
          <h2
            id="executive-summary-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Key facts from supplied filings
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" aria-label="Evidence classification legend">
          <EvidenceBadge level="verified" compact />
          <EvidenceBadge level="potential_anomaly" compact />
          <EvidenceBadge level="missing_conflicting" compact />
        </div>
      </div>

      <div className="mt-4 max-w-[74ch] space-y-3 text-sm leading-relaxed text-ink">
        <p>{summary.availabilityLine}</p>
        <p>{summary.profitabilityLine}</p>
        {summary.consecutiveYoyNote ? (
          <p className="rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
            {summary.consecutiveYoyNote}
          </p>
        ) : null}
        <p className="text-ink-muted">{summary.anomaliesLine}</p>
        <p className="text-ink-muted">{summary.missingAndConflictsLine}</p>
      </div>
    </section>
  );
}
