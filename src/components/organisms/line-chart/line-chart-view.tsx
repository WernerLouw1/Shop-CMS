import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LineChartViewProps } from "./properties";

const tick = { fill: "var(--text-secondary)", fontSize: 11 };
const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  color: "var(--text-primary)",
  fontSize: "12px",
};

export function LineChartView({
  data,
  xKey,
  series,
  xLabel,
  yLabel,
  formatX,
  formatY,
  height,
  emptyLabel,
}: LineChartViewProps) {
  if (data.length === 0) {
    return <p className="chart-summary">{emptyLabel}</p>;
  }

  return (
    <div className="chart-frame" style={{ height }} aria-label={`${yLabel} by ${xLabel}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={tick}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            minTickGap={32}
            tickFormatter={(value) => formatX?.(value as string | number) ?? String(value)}
          />
          <YAxis
            tick={tick}
            axisLine={false}
            tickLine={false}
            width={72}
            tickFormatter={(value) => formatY?.(Number(value)) ?? String(value)}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value, name) => [formatY?.(Number(value)) ?? String(value), String(name)]}
            labelFormatter={(label) => formatX?.(label as string | number) ?? String(label)}
          />
          {series.map((item) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
