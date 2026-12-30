import type { CompanyIntelligenceReport } from '../../domain/types';
import { formatFyLabel, formatReadableDate } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';

export interface ShareholderHistoryProps {
  readonly report: CompanyIntelligenceReport;
}

export function ShareholderHistory({ report }: ShareholderHistoryProps) {
  const snapshots = report.yearSummaries
    .filter((y) => y.annualReturn?.raw.form === 'Annual return')
    .map((y) => {
      const ar = y.annualReturn!;
      const count = ar.raw.form === 'Annual return' ? ar.raw.shareholders : null;
      return {
        fy: y.fy,
        fyLabel: formatFyLabel(y.fy) ?? y.fy,
        id: ar.raw.id,
        filed: formatReadableDate(ar.filedIso ?? ar.raw.filed),
        shareholders: count,
      };
    });

  const latest = snapshots[snapshots.length - 1] ?? null;
  const missingArFinding = report.findings.find((f) => f.ruleId === 'MISSING_ANNUAL_RETURNS');
  const missingArFys = missingArFinding?.affectedFys ?? [];

  return (
    <section
      aria-labelledby="shareholder-history-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Ownership Snapshots
          </p>
          <h2
            id="shareholder-history-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Shareholder count history (Annual returns)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {latest
              ? `Latest known reported count: ${latest.shareholders} as of ${latest.fyLabel} (${latest.id}). This is a historical filing snapshot, not a confirmed current shareholder count.`
              : 'No Annual return filings with shareholder counts are available.'}
          </p>
        </div>

        <EvidenceBadge
          level={snapshots.length > 0 ? 'verified' : 'missing_conflicting'}
          {...(snapshots.length === 0 ? { subKind: 'missing' as const } : {})}
          compact
        />
      </div>

      {snapshots.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {snapshots.map((snap) => (
            <article
              key={snap.id}
              className="min-w-0 rounded-lg border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-navy">{snap.fyLabel}</span>
                <EvidenceBadge level="verified" compact />
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
                {snap.shareholders}
                <span className="ml-1.5 text-xs font-normal text-ink-muted">shareholders</span>
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                Source: {snap.id} · Filed: {snap.filed}
              </p>
            </article>
          ))}
        </div>
      ) : null}

      <div className="mt-4 space-y-2 rounded-lg border border-line bg-surface/70 px-4 py-3 text-xs leading-relaxed text-ink-muted">
        {missingArFys.length > 0 ? (
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 flex-1">
              <strong className="text-ink">
                Missing Annual returns ({missingArFys.length} FYs):
              </strong>{' '}
              {missingArFys.map((fy) => formatFyLabel(fy)).join(', ')}. These missing years prevent
              establishing a continuous shareholder history.
            </p>
            <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
          </div>
        ) : null}
        <p className="text-[11px]">
          The supplied records do not show when any shareholder joined or exited, do not provide
          shareholder identities or ownership percentages, and do not link count changes to share
          allotment filings.
        </p>
      </div>
    </section>
  );
}
