import { lineChartMessages } from "./messages";
import type { LineChartProps } from "./properties";
import { LineChartView } from "./line-chart-view";

export function LineChart({ height = 280, emptyLabel = lineChartMessages.empty, ...props }: LineChartProps) {
  return <LineChartView {...props} height={height} emptyLabel={emptyLabel} />;
}
