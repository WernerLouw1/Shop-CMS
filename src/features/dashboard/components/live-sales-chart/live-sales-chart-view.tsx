import { LineChart } from "../../../../components/organisms/line-chart";
import { formatUtcClock, formatUtcTime, formatZar } from "../../utils/dashboard-metrics";
import { salesChartTable } from "./messages";
import type { LiveSalesChartViewProps } from "./properties";

const salesSeries = [{ key: "revenue", label: "Revenue", color: "var(--chart-sales-stroke)" }] as const;

export function LiveSalesChartView({ sales }: LiveSalesChartViewProps) {
  const latest = sales[sales.length - 1];
  const points = sales.map((point) => ({
    timestamp: point.timestamp,
    revenue: point.revenue,
  }));

  return (
    <>
      <p className="chart-summary">
        {sales.length} readings. Latest {formatUtcTime(latest.timestamp)}: {formatZar(latest.revenue)},{" "}
        {latest.transactions} transactions, {latest.unitsSold} units.
      </p>
      <LineChart
        data={points}
        xKey="timestamp"
        series={salesSeries}
        xLabel="Time"
        yLabel="Revenue"
        formatX={formatUtcClock}
        formatY={formatZar}
      />
      <details className="chart-details">
        <summary>{salesChartTable.summary}</summary>
        <table className="chart-data">
          <caption className="chart-summary">{salesChartTable.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{salesChartTable.time}</th>
              <th scope="col">{salesChartTable.revenue}</th>
              <th scope="col">{salesChartTable.transactions}</th>
              <th scope="col">{salesChartTable.units}</th>
            </tr>
          </thead>
          <tbody>
            {[...sales].reverse().map((point) => (
              <tr key={point.timestamp}>
                <td>{formatUtcTime(point.timestamp)}</td>
                <td>{formatZar(point.revenue)}</td>
                <td>{point.transactions}</td>
                <td>{point.unitsSold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
