import { BarChart } from "../../../../components/organisms/bar-chart";
import { inventoryChartTable } from "./messages";
import type { InventoryChartViewProps } from "./properties";

const inventorySeries = [{ key: "quantity", label: "Quantity", color: "var(--chart-inventory-stroke)" }] as const;

export function InventoryChartView({ inventory }: InventoryChartViewProps) {
  const points = inventory.map((item) => ({
    category: item.category,
    quantity: item.quantity,
  }));

  return (
    <>
      <p className="chart-summary">{inventory.map((item) => `${item.category}: ${item.quantity}`).join(", ")}</p>
      <BarChart
        data={points}
        xKey="category"
        series={inventorySeries}
        xLabel="Category"
        yLabel="Quantity"
      />
      <details className="chart-details">
        <summary>{inventoryChartTable.summary}</summary>
        <table className="chart-data">
          <caption className="chart-summary">{inventoryChartTable.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{inventoryChartTable.category}</th>
              <th scope="col">{inventoryChartTable.quantity}</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.category}>
                <td>{item.category}</td>
                <td>{item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
