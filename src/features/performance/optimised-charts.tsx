import { memo, Profiler, useMemo } from "react";
import { LineChart } from "../../components/organisms/line-chart";
import { formatUtcClock, formatZar } from "../dashboard/utils/dashboard-metrics";
import { inventorySeriesConfig, salesSeriesConfig } from "./chart-config";
import { performanceMessages as messages } from "./messages";
import type { ChartRenderProps, InventoryChartProps, SalesChartProps } from "./properties";
import { formatQuantity } from "./utils/chart-format";
import { inventorySeries, salesSeries } from "./utils/replay-fixture";

export function OptimisedCharts({ step, onRender }: ChartRenderProps) {
  const sales = useMemo(() => salesSeries(step), [step]);
  const inventory = inventorySeries(step);

  return (
    <Profiler id="optimised" onRender={onRender}>
      <div className="metrics-body">
        <OptimisedSalesChart data={sales} onRender={onRender} />
        <OptimisedInventoryChart data={inventory} onRender={onRender} />
      </div>
    </Profiler>
  );
}

function OptimisedSalesChart({ data, onRender }: SalesChartProps) {
  const latest = data[data.length - 1];

  return (
    <Profiler id="optimised-sales" onRender={onRender}>
      <section className="metrics-panel" aria-labelledby="optimised-sales-heading">
        <h3 id="optimised-sales-heading">{messages.sales}</h3>
        <p className="chart-summary">{messages.latestSales(data.length, formatZar(latest.revenue))}</p>
        <LineChart
          data={data}
          xKey="timestamp"
          series={salesSeriesConfig}
          xLabel={messages.timeAxis}
          yLabel={messages.revenue}
          formatX={formatUtcClock}
          formatY={formatZar}
        />
      </section>
    </Profiler>
  );
}

const OptimisedInventoryChart = memo(function OptimisedInventoryChart({ data, onRender }: InventoryChartProps) {
  const latest = data[data.length - 1];

  return (
    <Profiler id="optimised-inventory" onRender={onRender}>
      <section className="metrics-panel" aria-labelledby="optimised-inventory-heading">
        <h3 id="optimised-inventory-heading">{messages.inventory}</h3>
        <p className="chart-summary">{messages.latestInventory(data.length, formatQuantity(latest.quantity))}</p>
        <LineChart
          data={data}
          xKey="timestamp"
          series={inventorySeriesConfig}
          xLabel={messages.timeAxis}
          yLabel={messages.units}
          formatX={formatUtcClock}
          formatY={formatQuantity}
        />
      </section>
    </Profiler>
  );
});
