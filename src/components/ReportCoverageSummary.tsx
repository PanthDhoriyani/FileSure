import type { CompanyIntelligenceReport } from '../domain/types';
import { formatFyLabel, normalizeDisplayText } from '../utils/format';
import { buildReportCoverageStats } from '../utils/summary';
import { EvidenceBadge } from './EvidenceBadge';

export interface ReportCoverageSummaryProps {
  readonly report: CompanyIntelligenceReport;
}

export function ReportCoverageSummary({ report }: ReportCoverageSummaryProps) {
  const stats = buildReportCoverageStats(report);
  const potentialAnomalyFindings = report.findings.filter(
    (f) => f.evidenceLevel === 'potential_anomaly',
  );
  const missingOrConflictingFindings = report.findings.filter(
    (f) => f.evidenceLevel === 'missing_conflicting',
  );

  return (
    <section
      aria-labelledby="report-coverage-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Report Coverage &amp; Evidence Quality
          </p>
          <h2
            id="report-coverage-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Completeness and reliability of supplied records
          </h2>
        </div>
        <p className="text-xs text-ink-muted">
          {stats.uniqueFilingIdCount} unique filing IDs from {stats.rawFilingCount} raw records
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-4">
          <span className="text-xs font-medium text-ink-muted">Reported financial years</span>
          <div className="mt-1.5">
            <EvidenceBadge level="verified" compact />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-ink">
            {stats.reportedFyCount}
            <span className="text-sm font-normal text-ink-muted">
              {' '}
              of {stats.totalFySpan} FYs
            </span>
          </p>
          <p className="mt-1.5 text-xs leading-snug text-ink-muted">
            {stats.reportedFyCount > 0
              ? stats.reportedFys.map((fy) => formatFyLabel(fy)).join(', ')
              : 'No Accounts FYs available.'}
          </p>
          {stats.deduplicatedCount > 0 || stats.revisedFyCount > 0 ? (
            <p className="mt-1.5 text-[11px] text-ink-muted">
              {stats.deduplicatedCount > 0
                ? `${stats.deduplicatedCount} duplicate excluded from counts.`
                : ''}
              {stats.deduplicatedCount > 0 && stats.revisedFyCount > 0 ? ' ' : ''}
              {stats.revisedFyCount > 0
                ? `${stats.revisedFyCount} revised FY active.`
                : ''}
            </p>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-4">
          <span className="text-xs font-medium text-ink-muted">Missing financial years</span>
          <div className="mt-1.5">
            <EvidenceBadge
              level={stats.missingFys.length > 0 ? 'missing_conflicting' : 'verified'}
              {...(stats.missingFys.length > 0 ? { subKind: 'missing' as const } : {})}
              compact
            />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-ink">
            {stats.missingFys.length}
          </p>
          <p className="mt-1.5 text-xs leading-snug text-ink-muted">
            {stats.missingFys.length > 0
              ? `${stats.missingFys.map((fy) => formatFyLabel(fy)).join(', ')} — not treated as zero or inactivity.`
              : 'No missing Accounts FYs in span.'}
          </p>
        </div>

        <div className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-4">
          <span className="text-xs font-medium text-ink-muted">Anomaly findings</span>
          <div className="mt-1.5">
            <EvidenceBadge
              level={
                potentialAnomalyFindings.length > 0 ? 'potential_anomaly' : 'verified'
              }
              compact
            />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-ink">
            {potentialAnomalyFindings.length}
          </p>
          <p className="mt-1.5 text-xs leading-snug text-ink-muted">
            {potentialAnomalyFindings.length > 0
              ? potentialAnomalyFindings.map((f) => normalizeDisplayText(f.title)).join('; ')
              : 'No potential anomalies flagged.'}
          </p>
        </div>

        <div className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-4">
          <span className="text-xs font-medium text-ink-muted">Missing / conflicting</span>
          <div className="mt-1.5">
            <EvidenceBadge
              level={
                missingOrConflictingFindings.length > 0
                  ? 'missing_conflicting'
                  : 'verified'
              }
              {...(stats.conflictingFindingsCount > 0
                ? { subKind: 'conflicting' as const }
                : missingOrConflictingFindings.length > 0
                  ? { subKind: 'missing' as const }
                  : {})}
              compact
            />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-ink">
            {missingOrConflictingFindings.length}
          </p>
          <p className="mt-1.5 text-xs leading-snug text-ink-muted">
            {stats.conflictingFindingsCount > 0
              ? `${stats.conflictingFindingsCount} conflict(s) and ${missingOrConflictingFindings.length - stats.conflictingFindingsCount} missing-information finding(s).`
              : missingOrConflictingFindings.length > 0
                ? `${missingOrConflictingFindings.length} missing-information finding(s).`
                : 'No missing or conflicting findings.'}
          </p>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
        Record coverage describes what can be established from the supplied filings. It is not a
        composite score and does not imply business quality or solvency.
      </p>
    </section>
  );
}
