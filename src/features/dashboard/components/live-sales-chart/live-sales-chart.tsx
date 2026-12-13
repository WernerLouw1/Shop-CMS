import { useDashboardSales, useDashboardUpdatedAt } from "../../hooks/use-dashboard-metrics";
import { chartReadState, sourceIsStale } from "../../utils/chart-state";
import { LiveSalesChartView } from "./live-sales-chart-view";
import { salesChartMessages } from "./messages";

export function LiveSalesChart() {
  return (
    <section className="metrics-panel" aria-labelledby="live-sales-heading">
      <h3 id="live-sales-heading">Sales</h3>
      <SalesStatus />
      <SalesFigure />
    </section>
  );
}

function SalesStatus() {
  const { data, isPending, isFetching, isError } = useDashboardSales("status");
  const updatedAt = useDashboardUpdatedAt("status");
  const message = salesChartMessages[chartReadState({
    isPending,
    isFetching,
    isError,
    isStale: sourceIsStale(updatedAt.data),
    count: data?.length,
  })];
  if (!message || isFetching) return <p className="chart-summary">&nbsp;</p>;
  return <p className="chart-summary">{message}</p>;
}

function SalesFigure() {
  const { data, isPending } = useDashboardSales();
  if (isPending || !data || data.length === 0) return null;
  return <LiveSalesChartView sales={data} />;
}
