import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BarChartViewProps } from "./properties";

const tick = { fill: "var(--text-secondary)", fontSize: 11 };
const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  color: "var(--text-primary)",
  fontSize: "12px",
};

export function BarChartView({
  data,
  xKey,
  series,
  xLabel,
  yLabel,
  formatX,
  formatY,
  height,
  emptyLabel,
}: BarChartViewProps) {
  if (data.length === 0) {
    return <p className="chart-summary">{emptyLabel}</p>;
  }

  return (
    <div className="chart-frame" style={{ height }} aria-label={`${yLabel} by ${xLabel}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={tick}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            interval={0}
            tickFormatter={(value) => formatX?.(value as string | number) ?? String(value)}
          />
          <YAxis
            tick={tick}
            axisLine={false}
            tickLine={false}
            width={48}
            allowDecimals={false}
            tickFormatter={(value) => formatY?.(Number(value)) ?? String(value)}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value, name) => [formatY?.(Number(value)) ?? String(value), String(name)]}
            labelFormatter={(label) => formatX?.(label as string | number) ?? String(label)}
          />
          {series.map((item) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              fill={item.color}
              radius={[2, 2, 0, 0]}
              isAnimationActive={false}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
