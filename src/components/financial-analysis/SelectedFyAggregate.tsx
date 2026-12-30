import type { CompanyIntelligenceReport, DisplayUnit } from '../../domain/types';
import { formatFyLabel, formatInrAmount, formatPercent } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import { ProvenanceBlock } from './ProvenanceBlock';

export interface SelectedFyAggregateProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

export function SelectedFyAggregate({ report, displayUnit }: SelectedFyAggregateProps) {
  const { selectedFysSummary } = report.expandedMetrics;
  const revText = formatInrAmount(selectedFysSummary.revenueInr.value, displayUnit);
  const profitText = formatInrAmount(selectedFysSummary.reportedProfitInr.value, displayUnit);
  const aggMarginText = formatPercent(selectedFysSummary.aggregateMarginPct.value);

  const fyIdPairs = selectedFysSummary.includedFys.map((fy) => {
    const summary = report.yearSummaries.find((s) => s.fy === fy);
    return {
      fy,
      fyLabel: formatFyLabel(fy) ?? fy,
      id: summary?.activeAccount?.raw.id ?? '—',
      isRevised: summary?.tags.includes('revised') ?? false,
      isDeduplicated: summary?.tags.includes('deduplicated') ?? false,
    };
  });

  return (
    <article
      className="rounded-xl border border-line bg-surface/60 p-4 sm:p-5"
      data-testid="selected-fy-aggregate"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy">
            4. Selected Financial-Year Aggregate
          </p>
          <h3 className="mt-1 text-base font-semibold text-ink">{selectedFysSummary.label}</h3>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <EvidenceBadge level="verified" compact />
          <span className="inline-flex items-center rounded-full border border-line bg-card px-2 py-0.5 text-[11px] font-medium text-ink-muted">
            Derived metric
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-card p-3.5">
          <span className="block text-[11px] font-medium text-ink-muted">Revenue total</span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-ink">
            {revText ?? 'Unavailable'}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-card p-3.5">
          <span className="block text-[11px] font-medium text-ink-muted">
            Reported profit total
          </span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-ink">
            {profitText ?? 'Unavailable'}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-card p-3.5">
          <span className="block text-[11px] font-medium text-ink-muted">
            Derived aggregate ratio ({selectedFysSummary.includedFys.length} selected FYs)
          </span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-ink">
            {aggMarginText ?? 'Unavailable'}
          </span>
          <span className="mt-1 block text-[10px] leading-snug text-ink-muted">
            Not a reported company metric. Formula:{' '}
            <code>{selectedFysSummary.aggregateMarginPct.provenance.formula}</code>
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-line bg-card p-3.5 text-xs">
          <p className="font-semibold text-ink">
            Included financial years ({fyIdPairs.length})
          </p>
          <ul className="mt-2 space-y-1 text-ink-muted">
            {fyIdPairs.map((item) => (
              <li key={item.fy} className="flex flex-wrap justify-between gap-2">
                <span>
                  {item.fyLabel}
                  {item.isRevised ? ' (revised)' : ''}
                  {item.isDeduplicated ? ' (deduplicated, counted once)' : ''}
                </span>
                <span className="font-medium text-ink">{item.id}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-line bg-card p-3.5 text-xs">
          <p className="font-semibold text-ink">
            Excluded financial years ({selectedFysSummary.excludedFys.length})
          </p>
          <ul className="mt-2 space-y-2 text-ink-muted">
            {selectedFysSummary.excludedFys.map((ex) => (
              <li key={ex.fy}>
                <span className="font-medium text-ink">
                  {formatFyLabel(ex.fy)}
                  {ex.recordIds.length > 0 ? ` (${ex.recordIds.join(', ')})` : ''}:
                </span>{' '}
                {ex.reason}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="mt-4 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-ink-muted">
        <li>
          This is a sum of selected reported financial years — <strong className="text-ink">not</strong>{' '}
          lifetime revenue or lifetime profit.
        </li>
        <li>
          It does not represent a continuous seven-year period of operation and should not be
          described as cumulative cash flow or money received.
        </li>
        {report.revisions.length > 0 ? (
          <li>
            Revised filings are selected over superseded versions (
            {report.revisions.map((r) => `${r.activeId} instead of ${r.supersededId}`).join(', ')}).
          </li>
        ) : null}
        {report.duplicateGroups.length > 0 ? (
          <li>
            Duplicate records are counted once (
            {report.duplicateGroups.map((g) => g.recordIds[0]).join(', ')}).
          </li>
        ) : null}
      </ul>

      <ProvenanceBlock provenance={selectedFysSummary.revenueInr.provenance} />
    </article>
  );
}
