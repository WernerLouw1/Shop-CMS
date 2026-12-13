import { Profiler } from "react";
import { LineChart } from "../../components/organisms/line-chart";
import type { ChartSeries } from "../../components/organisms/line-chart/properties";
import { formatUtcClock, formatZar } from "../dashboard/utils/dashboard-metrics";
import { inventorySeriesConfig, salesSeriesConfig } from "./chart-config";
import { performanceMessages as messages } from "./messages";
import type { ChartRenderProps, InventoryChartProps, SalesChartProps } from "./properties";
import { formatQuantity } from "./utils/chart-format";
import { inventorySeries, salesSeries } from "./utils/replay-fixture";

export function BaselineCharts({ step, onRender }: ChartRenderProps) {
  const sales = salesSeries(step).map((point) => ({
    timestamp: point.timestamp,
    revenue: point.revenue,
  }));
  const inventory = inventorySeries(step).map((point) => ({
    timestamp: point.timestamp,
    quantity: point.quantity,
  }));

  return (
    <Profiler id="baseline" onRender={onRender}>
      <div className="metrics-body">
        <BaselineSalesChart data={sales} onRender={onRender} />
        <BaselineInventoryChart data={inventory} onRender={onRender} />
      </div>
    </Profiler>
  );
}

function BaselineSalesChart({ data, onRender }: SalesChartProps) {
  const latest = data[data.length - 1];

  return (
    <Profiler id="baseline-sales" onRender={onRender}>
      <section className="metrics-panel" aria-labelledby="baseline-sales-heading">
        <h3 id="baseline-sales-heading">{messages.sales}</h3>
        <p className="chart-summary">{messages.latestSales(data.length, formatZar(latest.revenue))}</p>
        <LineChart
          data={data}
          xKey="timestamp"
          series={copySeries(salesSeriesConfig)}
          xLabel={messages.timeAxis}
          yLabel={messages.revenue}
          formatX={(value) => formatUtcClock(value)}
          formatY={(value) => formatZar(value)}
        />
      </section>
    </Profiler>
  );
}

function BaselineInventoryChart({ data, onRender }: InventoryChartProps) {
  const latest = data[data.length - 1];

  return (
    <Profiler id="baseline-inventory" onRender={onRender}>
      <section className="metrics-panel" aria-labelledby="baseline-inventory-heading">
        <h3 id="baseline-inventory-heading">{messages.inventory}</h3>
        <p className="chart-summary">{messages.latestInventory(data.length, formatQuantity(latest.quantity))}</p>
        <LineChart
          data={data}
          xKey="timestamp"
          series={copySeries(inventorySeriesConfig)}
          xLabel={messages.timeAxis}
          yLabel={messages.units}
          formatX={(value) => formatUtcClock(value)}
          formatY={(value) => formatQuantity(value)}
        />
      </section>
    </Profiler>
  );
}

function copySeries(series: readonly ChartSeries[]) {
  return series.map((item) => ({ key: item.key, label: item.label, color: item.color }));
}
