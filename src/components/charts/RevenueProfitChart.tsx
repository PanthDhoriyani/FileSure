import { AlertTriangle, HelpCircle } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DisplayUnit } from '../../domain/types';
import { formatInrAmount } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';
import { ChartTooltipWrapper } from './chartTooltipAdapter';
import { formatAxisCurrency, type FinancialChartPoint, type FinancialChartSeries } from './chartData';
import { useCompactViewport } from './useCompactViewport';

export interface RevenueProfitChartProps {
  readonly series: FinancialChartSeries;
  readonly displayUnit: DisplayUnit;
}

interface CustomDotProps {
  readonly cx?: number;
  readonly cy?: number;
  readonly payload?: FinancialChartPoint;
}

function ProfitDot({ cx, cy, payload }: CustomDotProps) {
  if (cx === undefined || cy === undefined || !payload) {
    return null;
  }
  if (payload.reportedProfitLineValue === null) {
    return null;
  }

  const fill = payload.isNegativeProfit ? '#b91c1c' : '#0f766e';
  const stroke = payload.isRevised ? '#1e3a5f' : '#ffffff';
  const strokeWidth = payload.isRevised ? 2.5 : 1.5;

  return (
    <circle
      cx={cx}
      cy={cy}
      r={payload.isRevised ? 5 : 4}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
    />
  );
}

function FlaggedProfitMarker({ cx, cy, payload }: CustomDotProps) {
  if (cx === undefined || cy === undefined || !payload || payload.flaggedProfitValue === null) {
    return null;
  }

  return (
    <g aria-label={`Potential anomaly marker for ${payload.fyLabel}`}>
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

export function RevenueProfitChart({ series, displayUnit }: RevenueProfitChartProps) {
  const isCompact = useCompactViewport();
  const axisWidth = displayUnit === 'lakhs' ? (isCompact ? 62 : 76) : isCompact ? 58 : 70;

  return (
    <section
      aria-labelledby="revenue-profit-chart-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Financial Trend
          </p>
          <h2
            id="revenue-profit-chart-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Reported revenue and Reported profit
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Revenue (left axis, bars) and Reported profit (right axis, line) use independent
            scales — compare directional trends, not bar-to-line height.
          </p>
        </div>

        <span className="shrink-0 text-xs font-medium text-ink-muted">
          Unit: {series.unitLong}
        </span>
      </div>

      {/* Accessible Legend */}
      <div
        className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-y border-line bg-surface/60 px-3 py-2 text-[11px] text-ink-muted"
        aria-label="Chart legend"
      >
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-navy" aria-hidden="true" />
          <span>Revenue (left)</span>
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="inline-block h-0.5 w-3.5 bg-[#0f766e]" aria-hidden="true" />
          <span className="inline-block h-2 w-2 rounded-full bg-[#0f766e]" aria-hidden="true" />
          <span>Reported profit (right)</span>
        </span>
        {series.hasNegativeProfit ? (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="inline-block h-2 w-2 rounded-full bg-conflict" aria-hidden="true" />
            <span>Negative profit</span>
          </span>
        ) : null}
        {series.hasRevisedFy ? (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="inline-block h-2.5 w-2.5 rounded-xs border-2 border-navy bg-[#3b6a9c]"
              aria-hidden="true"
            />
            <span>Revised</span>
          </span>
        ) : null}
        {series.scaleAnomalyPoints.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-anomaly">
            <span
              className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-anomaly bg-anomaly-bg text-[9px] font-bold"
              aria-hidden="true"
            >
              !
            </span>
            <span>Potential anomaly</span>
          </span>
        ) : null}
        {series.missingFyLabels.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="inline-block h-2.5 w-0 border-l border-dashed border-slate-400"
              aria-hidden="true"
            />
            <span>Missing FY (gap)</span>
          </span>
        ) : null}
      </div>

      {/* Responsive Chart Container */}
      <div
        className="mt-4 h-[300px] w-full min-w-0 sm:h-[340px]"
        data-testid="revenue-profit-chart"
        role="img"
        aria-label={`Dual-axis chart of reported revenue and Reported profit across ${series.points.length} financial years in ${series.unitLong}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={[...series.points]}
            margin={{ top: 26, right: 6, bottom: isCompact ? 26 : 16, left: 2 }}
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
              yAxisId="revenue"
              orientation="left"
              tick={{ fill: '#1e3a5f', fontSize: isCompact ? 10 : 11 }}
              tickLine={false}
              axisLine={false}
              width={axisWidth}
              tickFormatter={(value: number) => formatAxisCurrency(value, displayUnit)}
            />
            <YAxis
              yAxisId="profit"
              orientation="right"
              tick={{ fill: '#0f766e', fontSize: isCompact ? 10 : 11 }}
              tickLine={false}
              axisLine={false}
              width={axisWidth}
              tickFormatter={(value: number) => formatAxisCurrency(value, displayUnit)}
            />
            <ReferenceLine
              yAxisId="profit"
              y={0}
              stroke="#94a3b8"
              strokeDasharray="4 3"
              strokeWidth={1}
            />

            {series.points
              .filter((p) => p.isMissing)
              .map((p) => (
                <ReferenceLine
                  key={`missing-${p.fy}`}
                  yAxisId="revenue"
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
              cursor={{ fill: 'rgba(226, 232, 240, 0.35)' }}
              content={<ChartTooltipWrapper displayUnit={displayUnit} focus="revenue_profit" />}
            />

            <Bar
              yAxisId="revenue"
              dataKey="revenueDisplay"
              name="Reported revenue"
              maxBarSize={26}
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            >
              {series.points.map((point) => {
                if (point.isScaleAnomaly) {
                  return (
                    <Cell
                      key={`bar-${point.fy}`}
                      fill="#fef3c7"
                      stroke="#b45309"
                      strokeWidth={1.5}
                      strokeDasharray="3 2"
                    />
                  );
                }
                if (point.isRevised) {
                  return (
                    <Cell
                      key={`bar-${point.fy}`}
                      fill="#3b6a9c"
                      stroke="#1e3a5f"
                      strokeWidth={1.5}
                    />
                  );
                }
                return <Cell key={`bar-${point.fy}`} fill="#1e3a5f" />;
              })}
            </Bar>

            <Line
              yAxisId="profit"
              type="linear"
              dataKey="reportedProfitLineValue"
              name="Reported profit"
              stroke="#0f766e"
              strokeWidth={2}
              connectNulls={false}
              isAnimationActive={false}
              dot={<ProfitDot />}
              activeDot={{ r: 6, fill: '#0f766e', stroke: '#ffffff', strokeWidth: 2 }}
            />

            <Line
              yAxisId="profit"
              type="linear"
              dataKey="flaggedProfitValue"
              name="Flagged Reported profit"
              stroke="transparent"
              strokeWidth={0}
              connectNulls={false}
              isAnimationActive={false}
              legendType="none"
              dot={<FlaggedProfitMarker />}
              activeDot={{ r: 8, fill: '#fffbeb', stroke: '#b45309', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Contextual Footnotes for Flagged & Missing Points */}
      <div className="mt-4 space-y-2 border-t border-line pt-4">
        {series.scaleAnomalyPoints.map((point) => (
          <div
            key={`flag-note-${point.fy}`}
            data-finding-ref={point.relatedFindingId ?? undefined}
            className="flex flex-col gap-2 rounded-lg border border-anomaly/30 bg-anomaly-bg px-3.5 py-2.5 text-xs text-ink sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-anomaly" aria-hidden="true" />
              <div className="min-w-0 leading-relaxed">
                <span className="font-semibold text-anomaly">
                  {point.fyLabel} ({point.sourceId ?? 'filing'}):
                </span>{' '}
                Official reported values shown ({point.rawRevenue} {point.rawUnit} /{' '}
                {formatInrAmount(point.revenueInr, displayUnit)} revenue; {point.rawProfit}{' '}
                {point.rawUnit} / {formatInrAmount(point.reportedProfitInr, displayUnit)} Reported
                profit). Potential anomaly — source reports {point.rawUnit}; unit interpretation
                requires verification. Continuous trend lines are broken around this point.
              </div>
            </div>
            <div className="shrink-0">
              <EvidenceBadge level="potential_anomaly" compact />
            </div>
          </div>
        ))}

        {series.missingFyLabels.length > 0 ? (
          <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2">
              <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              <span>
                <span className="font-medium text-ink">
                  {series.missingFyLabels.join(', ')}:
                </span>{' '}
                Missing accounts filing — rendered as a gap, never plotted as zero, with no line
                connecting across the missing year.
              </span>
            </div>
            <div className="shrink-0">
              <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
            </div>
          </div>
        ) : null}

        {series.hasFirstReportedFy ? (
          <p className="text-[11px] text-ink-muted">
            * First reported financial year in the supplied records. Exact reporting-period start
            and commercial commencement date are not stated.
          </p>
        ) : null}
      </div>
    </section>
  );
}
