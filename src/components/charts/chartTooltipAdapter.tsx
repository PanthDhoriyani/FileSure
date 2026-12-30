import type { DisplayUnit } from '../../domain/types';
import { FinancialChartTooltip } from './ChartTooltip';
import type { FinancialChartPoint } from './chartData';

interface RechartsTooltipBridgeProps {
  readonly active?: boolean;
  readonly payload?: ReadonlyArray<{ readonly payload?: FinancialChartPoint }>;
  readonly displayUnit: DisplayUnit;
  readonly focus: 'revenue_profit' | 'margin';
}

export function ChartTooltipWrapper({
  active,
  payload,
  displayUnit,
  focus,
}: RechartsTooltipBridgeProps) {
  return (
    <FinancialChartTooltip
      {...(active !== undefined ? { active } : {})}
      {...(payload !== undefined ? { payload } : {})}
      displayUnit={displayUnit}
      focus={focus}
    />
  );
}
