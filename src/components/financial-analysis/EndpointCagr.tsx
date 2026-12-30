import type { CompanyIntelligenceReport } from '../../domain/types';
import { formatFyLabel, formatPercent } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import { ProvenanceBlock } from './ProvenanceBlock';

export interface EndpointCagrProps {
  readonly report: CompanyIntelligenceReport;
}

export function EndpointCagr({ report }: EndpointCagrProps) {
  const { endpointRevenueCagrFullFyPct, endpointProfitCagrFullFyPct } = report.expandedMetrics;
  const endpoints = endpointRevenueCagrFullFyPct.provenance.fyEndpoints;
  const intervals = endpointRevenueCagrFullFyPct.provenance.inputs.elapsedIntervals;
  const missingFys = report.yearSummaries
    .filter((s) => !s.hasAccounts)
    .map((s) => formatFyLabel(s.fy));
  const flaggedFys = report.yearSummaries
    .filter((s) => s.eligibility.triggeringRuleIds.includes('SCALE_OUTLIER_UNIT_CHECK'))
    .map((s) => `${formatFyLabel(s.fy)}${s.activeAccount ? ` (${s.activeAccount.raw.id})` : ''}`);
  const lossFys = report.yearSummaries
    .filter(
      (s) =>
        s.activeAccount?.accounts &&
        s.eligibility.status === 'eligible' &&
        s.activeAccount.accounts.reportedProfitInr < 0 &&
        (!endpoints || s.fy > endpoints[0]),
    )
    .map((s) => formatFyLabel(s.fy));

  return (
    <article
      className="rounded-xl border border-slate-300 bg-slate-50 p-4 sm:p-5"
      data-testid="endpoint-cagr"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
            6. Reference Only — Not a Headline KPI
          </p>
          <h3 className="mt-1 text-base font-semibold text-ink">
            Endpoint CAGR — Reference Only
          </h3>
          {endpoints ? (
            <p className="mt-0.5 text-xs text-ink-muted">
              Period: {formatFyLabel(endpoints[0])} to {formatFyLabel(endpoints[1])} (
              {intervals ?? '—'} elapsed intervals)
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <EvidenceBadge level="potential_anomaly" compact />
          <span className="inline-flex items-center rounded-full border border-line bg-card px-2 py-0.5 text-[11px] font-medium text-ink-muted">
            Derived metric
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-card p-3.5">
          <span className="block text-[11px] text-ink-muted">
            Revenue endpoint CAGR (reference only)
          </span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-ink">
            {formatPercent(endpointRevenueCagrFullFyPct.value, { showPlus: true }) ??
              'Unavailable'}
          </span>
        </div>
        <div className="rounded-lg border border-line bg-card p-3.5">
          <span className="block text-[11px] text-ink-muted">
            Reported profit endpoint CAGR (reference only)
          </span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-ink">
            {formatPercent(endpointProfitCagrFullFyPct.value, { showPlus: true }) ??
              'Unavailable'}
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-anomaly/25 bg-anomaly-bg/50 p-3.5 text-xs leading-relaxed text-ink">
        <p className="font-semibold text-anomaly">Why endpoint CAGR can mislead in this dataset</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-ink-muted">
          <li>Compares only two endpoints rather than describing each year&apos;s performance.</li>
          {missingFys.length > 0 ? (
            <li>Spans missing accounts year(s) ({missingFys.join(', ')}).</li>
          ) : null}
          {flaggedFys.length > 0 ? (
            <li>Spans flagged potential unit-scale anomaly year(s) ({flaggedFys.join(', ')}).</li>
          ) : null}
          {lossFys.length > 0 ? (
            <li>Masks intermediate declines and reported loss year(s) ({lossFys.join(', ')}).</li>
          ) : null}
          <li>Does not establish a smooth or consistent annual growth trajectory.</li>
          <li>
            Reported profit CAGR inherits uncertainty over the unstated accounting definition of
            Reported profit.
          </li>
        </ul>
      </div>

      <ProvenanceBlock provenance={endpointRevenueCagrFullFyPct.provenance} />
    </article>
  );
}
