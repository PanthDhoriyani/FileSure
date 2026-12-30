import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CircleDot,
  HelpCircle,
} from 'lucide-react';
import type { CompanyIntelligenceReport } from '../../domain/types';
import { normalizeDisplayText } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import { buildTimelineDisplayItems, type TimelineDisplayItem } from './timelineData';

export interface FinancialTimelineProps {
  readonly report: CompanyIntelligenceReport;
}

function formatLakhsDelta(deltaInr: number): string {
  const sign = deltaInr > 0 ? '+' : deltaInr < 0 ? '−' : '';
  return `${sign}₹${(Math.abs(deltaInr) / 100_000).toFixed(2)} lakh`;
}

function formatPpDelta(deltaPp: number | null): string {
  if (deltaPp === null) {
    return 'Unavailable';
  }
  const sign = deltaPp > 0 ? '+' : deltaPp < 0 ? '−' : '';
  return `${sign}${Math.abs(deltaPp).toFixed(2)} pp`;
}

function TimelineMarker({ item }: { readonly item: TimelineDisplayItem }) {
  if (item.isLoanConflict) {
    return (
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-conflict/30 bg-conflict-bg text-conflict"
        aria-hidden="true"
      >
        <AlertOctagon className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (item.isMissingGap) {
    return (
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-slate-600"
        aria-hidden="true"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (item.evidenceLevel === 'potential_anomaly') {
    return (
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-anomaly/30 bg-anomaly-bg text-anomaly"
        aria-hidden="true"
      >
        <AlertTriangle className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-navy/25 bg-card text-navy"
      aria-hidden="true"
    >
      <CircleDot className="h-3.5 w-3.5" />
    </span>
  );
}

function ContextPill({ label }: { readonly label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
      {label}
    </span>
  );
}

export function FinancialTimeline({ report }: FinancialTimelineProps) {
  const items = buildTimelineDisplayItems(report);
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set());

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="financial-timeline-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Filing History
          </p>
          <h2
            id="financial-timeline-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Chronological timeline of filings
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Ordered by actual filing date. Dates are labelled{' '}
            <span className="font-medium text-ink">Filed:</span> and do not necessarily reflect
            legal, operational, or loan event dates.
          </p>
        </div>

        <span className="shrink-0 text-xs text-ink-muted">
          {items.length} timeline entries
        </span>
      </div>

      <ol className="relative mt-6 space-y-4">
        {/* Vertical track line */}
        <span
          className="pointer-events-none absolute top-3 bottom-3 left-[11px] w-px bg-line"
          aria-hidden="true"
        />

        {items.map((item) => {
          const isExpanded = expandedIds.has(item.id);
          const hasDetails =
            item.relatedFindings.length > 0 ||
            (item.duplicateCopies && item.duplicateCopies.length > 1) ||
            item.revisionDetail !== undefined;

          return (
            <li key={item.id} className="relative flex items-start gap-3 sm:gap-4">
              <div className="relative z-10 mt-0.5">
                <TimelineMarker item={item} />
              </div>

              <article
                className={`min-w-0 flex-1 rounded-lg border p-4 ${
                  item.isLoanConflict
                    ? 'border-conflict/25 bg-conflict-bg/35'
                    : item.isMissingGap
                      ? 'border-dashed border-slate-300 bg-surface'
                      : item.isScaleAnomaly
                        ? 'border-anomaly/30 bg-anomaly-bg/35'
                        : 'border-line bg-surface/40'
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-muted">
                      <span className="font-semibold uppercase tracking-[0.06em] text-navy">
                        {item.formLabel}
                      </span>
                      {item.filingId ? <span>ID: {item.filingId}</span> : null}
                      {item.filedDisplay ? (
                        <span className="font-medium text-ink">{item.filedDisplay}</span>
                      ) : null}
                      {item.fyDisplay ? <span>{item.fyDisplay}</span> : null}
                    </div>

                    <h3 className="mt-1 break-words text-sm font-semibold text-ink">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <EvidenceBadge
                      level={item.evidenceLevel}
                      {...(item.subKind ? { subKind: item.subKind } : {})}
                      compact
                    />
                  </div>
                </div>

                {/* Neutral Lifecycle / Context Tags (separate from anomaly status) */}
                {item.lifecycleStatus === 'active' ||
                item.tags.length > 0 ||
                item.isFilingLag ? (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {item.lifecycleStatus === 'active' &&
                    (item.isScaleAnomaly || item.isFilingLag || item.isLoanConflict) ? (
                      <ContextPill label="Lifecycle: Active" />
                    ) : null}
                    {item.isFirstReportedFy ? (
                      <ContextPill label="First reported financial year" />
                    ) : null}
                    {item.tags.includes('deduplicated') ? (
                      <ContextPill label="Deduplicated (counted once)" />
                    ) : null}
                    {item.tags.includes('revised') ? (
                      <ContextPill label="Revised (active version)" />
                    ) : null}
                    {item.isFilingLag ? (
                      <ContextPill label="Filing timing" />
                    ) : null}
                    {item.fyIsInferred ? (
                      <ContextPill label="FY inferred from filing date" />
                    ) : null}
                  </div>
                ) : null}

                <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">{item.summary}</p>

                {/* Essential inline comparison for Revised Accounts (visible without clicking) */}
                {item.revisionDetail ? (
                  <div className="mt-3 rounded-md border border-line bg-card p-3 text-xs">
                    <p className="font-medium text-ink">
                      Revision comparison ({item.revisionDetail.fyLabel} — single financial year)
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div className="rounded bg-surface px-2.5 py-1.5">
                        <span className="block text-[10px] uppercase text-ink-muted">
                          Revenue change
                        </span>
                        <span className="font-semibold tabular-nums text-ink">
                          {formatLakhsDelta(item.revisionDetail.revenueDeltaInr)}
                        </span>
                      </div>
                      <div className="rounded bg-surface px-2.5 py-1.5">
                        <span className="block text-[10px] uppercase text-ink-muted">
                          Reported profit change
                        </span>
                        <span className="font-semibold tabular-nums text-ink">
                          {formatLakhsDelta(item.revisionDetail.reportedProfitDeltaInr)}
                        </span>
                      </div>
                      <div className="rounded bg-surface px-2.5 py-1.5">
                        <span className="block text-[10px] uppercase text-ink-muted">
                          Margin change
                        </span>
                        <span className="font-semibold tabular-nums text-ink">
                          {formatPpDelta(item.revisionDetail.marginDeltaPp)}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-[11px] text-ink-muted">
                      Active: {item.revisionDetail.activeId} (Filed:{' '}
                      {item.revisionDetail.activeFiled}) · Superseded:{' '}
                      {item.revisionDetail.supersededId} (Filed:{' '}
                      {item.revisionDetail.supersededFiled})
                      {item.revisionDetail.filingDateGapDays !== null
                        ? ` · Filing-date interval: ${item.revisionDetail.filingDateGapDays} days`
                        : ''}
                    </p>
                  </div>
                ) : null}

                {/* Footer source + optional lightweight expand */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5">
                  <span className="text-[11px] text-ink-muted">
                    {item.sourceIds.length > 0
                      ? `Source: ${item.sourceIds.join(', ')}`
                      : 'No Accounts record assigned'}
                  </span>

                  {hasDetails ? (
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-navy hover:bg-surface"
                    >
                      <span>{isExpanded ? 'Hide details' : 'View details'}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  ) : null}
                </div>

                {/* Expandable details: raw duplicates, original vs revised values, linked findings */}
                {isExpanded && hasDetails ? (
                  <div className="mt-3 space-y-3 border-t border-line pt-3 text-xs">
                    {item.duplicateCopies && item.duplicateCopies.length > 1 ? (
                      <div className="rounded-md border border-line bg-card p-3">
                        <p className="font-medium text-ink">
                          Underlying duplicate raw records retained ({item.duplicateCopies.length})
                        </p>
                        <ul className="mt-1.5 space-y-1 text-[11px] text-ink-muted">
                          {item.duplicateCopies.map((copy) => (
                            <li key={copy.rawIndex}>
                              Index {copy.rawIndex} · {copy.id} · Raw filed:{' '}
                              <code>&quot;{copy.rawFiled}&quot;</code> → Normalized:{' '}
                              {copy.filedIso ?? 'invalid'} · Status: {copy.lifecycleStatus}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {item.revisionDetail ? (
                      <div className="rounded-md border border-line bg-card p-3 text-[11px] text-ink-muted">
                        <p className="font-medium text-ink">Original vs. revised raw values</p>
                        <p className="mt-1">
                          Original ({item.revisionDetail.supersededId}):{' '}
                          {item.revisionDetail.supersededRawRevenue} revenue ·{' '}
                          {item.revisionDetail.supersededRawProfit} Reported profit
                        </p>
                        <p className="mt-0.5">
                          Revised ({item.revisionDetail.activeId}):{' '}
                          {item.revisionDetail.activeRawRevenue} revenue ·{' '}
                          {item.revisionDetail.activeRawProfit} Reported profit
                        </p>
                      </div>
                    ) : null}

                    {item.relatedFindings.map((finding) => (
                      <div
                        key={finding.id}
                        className="rounded-md border border-line bg-card p-3 text-[11px] leading-relaxed"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-ink">{finding.title}</span>
                          <EvidenceBadge
                            level={finding.evidenceLevel}
                            {...(finding.subKind ? { subKind: finding.subKind } : {})}
                            compact
                          />
                        </div>
                        <p className="mt-1.5 text-ink-muted">
                          <strong className="text-ink">What filing says:</strong>{' '}
                          {normalizeDisplayText(finding.whatFilingSays)}
                        </p>
                        <p className="mt-1 text-ink-muted">
                          <strong className="text-ink">Why it matters:</strong>{' '}
                          {normalizeDisplayText(finding.whyItMatters)}
                        </p>
                        <p className="mt-1 text-ink-muted">
                          <strong className="text-ink">How handled:</strong>{' '}
                          {normalizeDisplayText(finding.howHandled)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
