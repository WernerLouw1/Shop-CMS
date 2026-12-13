import { barChartMessages } from "./messages";
import type { BarChartProps } from "./properties";
import { BarChartView } from "./bar-chart-view";

export function BarChart({ height = 280, emptyLabel = barChartMessages.empty, ...props }: BarChartProps) {
  return <BarChartView {...props} height={height} emptyLabel={emptyLabel} />;
}
