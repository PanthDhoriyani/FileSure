import type { DisplayUnit } from '../../domain/types';
import { formatInrAmount, formatPercent } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import type { FinancialChartPoint } from './chartData';

export interface FinancialChartTooltipProps {
  readonly active?: boolean;
  readonly payload?: ReadonlyArray<{ readonly payload?: FinancialChartPoint }>;
  readonly displayUnit: DisplayUnit;
  readonly focus?: 'revenue_profit' | 'margin';
}

export function FinancialChartTooltip({
  active,
  payload,
  displayUnit,
  focus = 'revenue_profit',
}: FinancialChartTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) {
    return null;
  }

  const revFormatted = formatInrAmount(point.revenueInr, displayUnit);
  const profitFormatted = formatInrAmount(point.reportedProfitInr, displayUnit);
  const marginFormatted = formatPercent(point.marginPct);

  return (
    <div
      className="w-[min(17.5rem,calc(100vw-2.5rem))] max-w-full rounded-lg border border-line bg-card p-3 text-xs text-ink break-words whitespace-normal shadow-md"
      role="status"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
        <span className="font-semibold text-ink">
          {point.fyLabel}
          {point.isFirstReportedFy ? ' *' : ''}
        </span>
        <EvidenceBadge
          level={point.evidenceLevel}
          {...(point.subKind ? { subKind: point.subKind } : {})}
          compact
        />
      </div>

      {point.isMissing ? (
        <div className="mt-2 space-y-1.5 leading-snug text-ink-muted">
          <p className="font-medium text-ink">
            Missing accounts filing — not treated as zero.
          </p>
          {point.filingsDatedInMissingFy.length > 0 ? (
            <p className="text-[11px]">
              Other filings carrying filing dates inside {point.fyLabel}:{' '}
              {point.filingsDatedInMissingFy.join(', ')}.
            </p>
          ) : null}
        </div>
      ) : (
        <dl className="mt-2 space-y-1.5">
          {focus === 'margin' ? (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-muted">Reported profit margin</dt>
              <dd
                className={`font-semibold tabular-nums ${
                  point.isNegativeMargin ? 'text-conflict' : 'text-ink'
                }`}
              >
                {marginFormatted ?? 'Unavailable'}
              </dd>
            </div>
          ) : null}

          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-muted">Reported revenue</dt>
            <dd className="font-medium tabular-nums text-ink">
              {revFormatted ?? 'Unavailable'}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-muted">Reported profit</dt>
            <dd
              className={`font-medium tabular-nums ${
                point.isNegativeProfit ? 'text-conflict' : 'text-ink'
              }`}
            >
              {profitFormatted ?? 'Unavailable'}
            </dd>
          </div>

          {focus === 'revenue_profit' ? (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-muted">Reported profit margin (calc.)</dt>
              <dd
                className={`font-medium tabular-nums ${
                  point.isNegativeMargin ? 'text-conflict' : 'text-ink'
                }`}
              >
                {marginFormatted ?? 'Unavailable'}
              </dd>
            </div>
          ) : null}

          {point.rawRevenue !== null && point.rawProfit !== null && point.rawUnit ? (
            <div className="border-t border-line/70 pt-1.5 text-[11px] text-ink-muted">
              Official filing ({point.sourceId ?? 'unknown'}): {point.rawRevenue} {point.rawUnit}{' '}
              rev · {point.rawProfit} {point.rawUnit} reported profit
            </div>
          ) : null}
        </dl>
      )}

      {point.revisionNote ? (
        <p className="mt-2 rounded bg-surface px-2 py-1 text-[11px] text-ink-muted">
          {point.revisionNote}
        </p>
      ) : null}

      {point.anomalyNote && !point.isMissing ? (
        <p className="mt-2 rounded border border-anomaly/25 bg-anomaly-bg px-2 py-1.5 text-[11px] leading-snug text-anomaly">
          {point.anomalyNote}
        </p>
      ) : null}

      {point.isFirstReportedFy ? (
        <p className="mt-1.5 text-[10px] text-ink-muted">
          * First reported financial year in supplied records.
        </p>
      ) : null}
    </div>
  );
}
