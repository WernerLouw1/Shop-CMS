import { useDashboardInventory, useDashboardUpdatedAt } from "../../hooks/use-dashboard-metrics";
import { chartReadState, sourceIsStale } from "../../utils/chart-state";
import { InventoryChartView } from "./inventory-chart-view";
import { inventoryChartMessages } from "./messages";

export function InventoryChart() {
  return (
    <section className="metrics-panel" aria-labelledby="inventory-chart-heading">
      <h3 id="inventory-chart-heading">Inventory</h3>
      <InventoryStatus />
      <InventoryFigure />
    </section>
  );
}

function InventoryStatus() {
  const { data, isPending, isFetching, isError } = useDashboardInventory("status");
  const updatedAt = useDashboardUpdatedAt("status");
  const message = inventoryChartMessages[chartReadState({
    isPending,
    isFetching,
    isError,
    isStale: sourceIsStale(updatedAt.data),
    count: data?.length,
  })];
  if (!message || isFetching) return <p className="chart-summary">&nbsp;</p>;
  return <p className="chart-summary">{message}</p>;
}

function InventoryFigure() {
  const { data, isPending } = useDashboardInventory();
  if (isPending || !data || data.length === 0) return null;
  return <InventoryChartView inventory={data} />;
}
