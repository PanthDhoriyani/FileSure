import type { CompanyIntelligenceReport, DisplayUnit } from '../../domain/types';
import { formatFyLabel, formatInrAmount, formatPercent } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import { ProvenanceBlock } from './ProvenanceBlock';

export interface RevenueBridgeProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

export function RevenueBridge({ report, displayUnit }: RevenueBridgeProps) {
  const { twoYearRevenueBridgePct, twoYearRevenueBridgeAnnualizedPct } = report.expandedMetrics;
  const endpoints = twoYearRevenueBridgePct.provenance.fyEndpoints;
  const startInr = Number(twoYearRevenueBridgePct.provenance.inputs.startRevenueInr);
  const endInr = Number(twoYearRevenueBridgePct.provenance.inputs.endRevenueInr);
  const recordIds = twoYearRevenueBridgePct.provenance.recordIds;

  const heading = endpoints
    ? `${formatFyLabel(endpoints[0])} to ${formatFyLabel(endpoints[1])} Revenue Bridge`
    : 'Two-Year Revenue Bridge';

  return (
    <article
      className="rounded-xl border border-line bg-surface/60 p-4 sm:p-5"
      data-testid="revenue-bridge"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy">
            5. Two-Year Revenue Bridge
          </p>
          <h3 className="mt-1 text-base font-semibold text-ink">{heading}</h3>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <EvidenceBadge level={twoYearRevenueBridgePct.evidenceLevel} compact />
          <span className="inline-flex items-center rounded-full border border-line bg-card px-2 py-0.5 text-[11px] font-medium text-ink-muted">
            Derived metric
          </span>
        </div>
      </div>

      {twoYearRevenueBridgePct.value !== null && endpoints ? (
        <>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-line bg-card p-3.5">
              <span className="block text-[11px] text-ink-muted">
                Starting ({formatFyLabel(endpoints[0])}, {recordIds[0]})
              </span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {formatInrAmount(Number.isFinite(startInr) ? startInr : null, displayUnit) ??
                  'Unavailable'}
              </span>
            </div>
            <div className="rounded-lg border border-line bg-card p-3.5">
              <span className="block text-[11px] text-ink-muted">
                Ending ({formatFyLabel(endpoints[1])}, {recordIds[1]})
              </span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {formatInrAmount(Number.isFinite(endInr) ? endInr : null, displayUnit) ??
                  'Unavailable'}
              </span>
            </div>
            <div className="rounded-lg border border-line bg-card p-3.5">
              <span className="block text-[11px] text-ink-muted">Total 2-year change</span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {formatPercent(twoYearRevenueBridgePct.value, { showPlus: true })}
              </span>
            </div>
            <div className="rounded-lg border border-line bg-card p-3.5">
              <span className="block text-[11px] text-ink-muted">Annualized change</span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {formatPercent(twoYearRevenueBridgeAnnualizedPct.value, { showPlus: true }) ??
                  'Unavailable'}
              </span>
            </div>
          </div>

          <p className="mt-3 rounded-lg border border-anomaly/25 bg-anomaly-bg/60 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
            <strong>Important:</strong> This compares two endpoint financial years separated by two
            years. It is <strong>not</strong> a consecutive-year YoY comparison, and the annualized
            rate does not prove smooth or uninterrupted annual growth across the excluded
            intermediate year.
          </p>

          <ProvenanceBlock provenance={twoYearRevenueBridgePct.provenance} />
        </>
      ) : (
        <p className="mt-3 text-xs text-ink-muted">
          {twoYearRevenueBridgePct.notMeaningfulReason ?? 'No eligible two-year bridge available.'}
        </p>
      )}
    </article>
  );
}
