import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DisplayUnit } from '../../domain/types';
import { EvidenceBadge } from '../EvidenceBadge';
import { ChartTooltipWrapper } from './chartTooltipAdapter';
import { formatAxisPercent, type FinancialChartPoint, type FinancialChartSeries } from './chartData';
import { useCompactViewport } from './useCompactViewport';

export interface ProfitMarginChartProps {
  readonly series: FinancialChartSeries;
  readonly displayUnit: DisplayUnit;
}

interface MarginDotProps {
  readonly cx?: number;
  readonly cy?: number;
  readonly payload?: FinancialChartPoint;
}

function MarginDot({ cx, cy, payload }: MarginDotProps) {
  if (cx === undefined || cy === undefined || !payload || payload.marginLineValue === null) {
    return null;
  }

  const fill = payload.isNegativeMargin ? '#b91c1c' : '#1e3a5f';
  return <circle cx={cx} cy={cy} r={4} fill={fill} stroke="#ffffff" strokeWidth={1.5} />;
}

function FlaggedMarginMarker({ cx, cy, payload }: MarginDotProps) {
  if (cx === undefined || cy === undefined || !payload || payload.flaggedMarginValue === null) {
    return null;
  }

  return (
    <g aria-label={`Potential anomaly margin marker for ${payload.fyLabel}`}>
      <circle cx={cx} cy={cy} r={8} fill="#fffbeb" stroke="#b45309" strokeWidth={2} />
      <text
        x={cx}
        y={cy + 3.5}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        fill="#b45309"
      >
        !
      </text>
    </g>
  );
}

export function ProfitMarginChart({ series, displayUnit }: ProfitMarginChartProps) {
  const isCompact = useCompactViewport();

  return (
    <section
      aria-labelledby="profit-margin-chart-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Margin Trend
          </p>
          <h2
            id="profit-margin-chart-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Reported profit margin (%)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Calculated from reported revenue and Reported profit. Accounting basis of reported
            profit is not specified in the supplied records.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <EvidenceBadge level="verified" compact />
          <span className="inline-flex items-center rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
            Derived metric
          </span>
        </div>
      </div>

      {/* Compact Legend */}
      <div
        className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line bg-surface/60 px-3 py-2 text-[11px] text-ink-muted"
        aria-label="Margin chart legend"
      >
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-navy" aria-hidden="true" />
          <span>Positive margin</span>
        </span>
        {series.hasNegativeMargin ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-conflict" aria-hidden="true" />
            <span>Negative margin</span>
          </span>
        ) : null}
        {series.scaleAnomalyPoints.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 text-anomaly">
            <span
              className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-anomaly bg-anomaly-bg text-[9px] font-bold"
              aria-hidden="true"
            >
              !
            </span>
            <span>Flagged FY (ratio unit-invariant; trend broken)</span>
          </span>
        ) : null}
        {series.missingFyLabels.length > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-0 border-l border-dashed border-slate-400"
              aria-hidden="true"
            />
            <span>Missing FY (gap, not zero)</span>
          </span>
        ) : null}
      </div>

      <div
        className="mt-4 h-[250px] w-full min-w-0 sm:h-[260px]"
        data-testid="profit-margin-chart"
        role="img"
        aria-label={`Chart of calculated Reported profit margin percentage across ${series.points.length} financial years`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={[...series.points]}
            margin={{ top: 26, right: isCompact ? 12 : 24, bottom: isCompact ? 26 : 12, left: 2 }}
          >
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="shortFy"
              tick={{ fill: '#475569', fontSize: isCompact ? 10 : 11 }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              interval={0}
              angle={isCompact ? -42 : 0}
              textAnchor={isCompact ? 'end' : 'middle'}
              height={isCompact ? 46 : 30}
              dy={isCompact ? 4 : 6}
            />
            <YAxis
              tick={{ fill: '#475569', fontSize: isCompact ? 10 : 11 }}
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={formatAxisPercent}
            />
            <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 3" strokeWidth={1} />

            {series.points
              .filter((p) => p.isMissing)
              .map((p) => (
                <ReferenceLine
                  key={`margin-missing-${p.fy}`}
                  x={p.shortFy}
                  stroke="#94a3b8"
                  strokeDasharray="3 3"
                  label={{
                    value: 'Missing',
                    position: 'top',
                    fill: '#64748b',
                    fontSize: 10,
                    dy: -4,
                  }}
                />
              ))}

            <Tooltip
              allowEscapeViewBox={{ x: false, y: false }}
              wrapperStyle={{ maxWidth: 'calc(100vw - 2rem)', zIndex: 30, pointerEvents: 'none' }}
              content={<ChartTooltipWrapper displayUnit={displayUnit} focus="margin" />}
            />

            <Line
              type="linear"
              dataKey="marginLineValue"
              name="Reported profit margin (%)"
              stroke="#1e3a5f"
              strokeWidth={2}
              connectNulls={false}
              isAnimationActive={false}
              dot={<MarginDot />}
              activeDot={{ r: 6, fill: '#1e3a5f', stroke: '#ffffff', strokeWidth: 2 }}
            />

            <Line
              type="linear"
              dataKey="flaggedMarginValue"
              name="Flagged margin (%)"
              stroke="transparent"
              strokeWidth={0}
              connectNulls={false}
              isAnimationActive={false}
              legendType="none"
              dot={<FlaggedMarginMarker />}
              activeDot={{ r: 8, fill: '#fffbeb', stroke: '#b45309', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
