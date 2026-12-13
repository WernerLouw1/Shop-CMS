import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Alert } from "../../../components/molecules/alert";
import { Button } from "../../../components/atoms/button";
import { Label } from "../../../components/atoms/label";
import {
  dashboardMetricsQueryKey,
  dashboardPollingIntervals,
  useDashboardInventory,
  useDashboardMetricsPolling,
  useDashboardSales,
} from "../hooks/use-dashboard-metrics";
import { formatUtcTime } from "../utils/dashboard-metrics";

const currency = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
});

const intervalOptions = dashboardPollingIntervals.map((intervalMs) => ({
  value: String(intervalMs),
  label: `${intervalMs / 1000} seconds`,
}));

export function RetailMetricsPanel() {
  const [intervalMs, setIntervalMs] = useState<number>(dashboardPollingIntervals[0]);
  const [paused, setPaused] = useState(false);

  return (
    <section className="table-card metrics-card" aria-labelledby="retail-metrics-heading">
      <div className="card-header">
        <div>
          <h2 id="retail-metrics-heading">Retail metrics</h2>
          <p>Live sales and inventory from the store table.</p>
        </div>
      </div>
      <MetricsControls
        intervalMs={intervalMs}
        paused={paused}
        onIntervalChange={setIntervalMs}
        onPausedChange={setPaused}
      />
      <div className="metrics-body">
        <SalesSummary />
        <InventorySummary />
      </div>
    </section>
  );
}

function MetricsControls({
  intervalMs,
  paused,
  onIntervalChange,
  onPausedChange,
}: {
  intervalMs: number;
  paused: boolean;
  onIntervalChange: (intervalMs: number) => void;
  onPausedChange: (paused: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const metrics = useDashboardMetricsPolling(intervalMs, paused);
  const lastFetch = metrics.dataUpdatedAt > 0 ? formatUtcTime(metrics.dataUpdatedAt) : "No successful fetch yet";
  const dataAge = metrics.data?.lastUpdated ? formatUtcTime(metrics.data.lastUpdated) : "No stored timestamp";

  return (
    <>
      <div className="metrics-toolbar">
        <div className="form-field">
          <Label htmlFor="retail-metrics-interval">Polling interval</Label>
          <select
            id="retail-metrics-interval"
            className="input"
            value={String(intervalMs)}
            onChange={(event) => onIntervalChange(Number(event.target.value))}
          >
            {intervalOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <Button
          type="button"
          variant="secondary"
          aria-pressed={paused}
          onClick={() => onPausedChange(!paused)}
        >
          {paused ? "Resume" : "Pause"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => void queryClient.refetchQueries({ queryKey: dashboardMetricsQueryKey })}
        >
          Refresh
        </Button>
      </div>
      <div className="metrics-status">
        <p>{statusLabel(metrics.isPending, metrics.isFetching, metrics.isError, Boolean(metrics.data), paused, intervalMs)}</p>
        <p>Last successful fetch: {lastFetch}</p>
        <p>Stored data time: {dataAge}</p>
        {metrics.isError && (
          <Alert tone="error">
            {metrics.data
              ? "The latest refresh failed. Showing the last successful read."
              : "Metrics are unavailable."}
          </Alert>
        )}
      </div>
    </>
  );
}

function statusLabel(
  isPending: boolean,
  isFetching: boolean,
  isError: boolean,
  hasData: boolean,
  paused: boolean,
  intervalMs: number,
) {
  if (isPending) return "Loading metrics";
  if (isFetching) return "Refreshing";
  if (isError && hasData) return "Showing the last successful read";
  if (isError) return "Metrics are unavailable";
  if (paused) return "Polling is paused";
  return `Polling every ${intervalMs / 1000} seconds`;
}

function SalesSummary() {
  const { data, isPending } = useDashboardSales();
  const latest = data?.[data.length - 1];

  return (
    <div className="metrics-panel">
      <h3>Sales</h3>
      {isPending && <p>Loading sales…</p>}
      {!isPending && !data && <p>Sales are unavailable.</p>}
      {data && data.length === 0 && <p>No sales yet.</p>}
      {latest && (
        <>
          <p>{data?.length} points, oldest first.</p>
          <p>
            Latest {formatUtcTime(latest.timestamp)}: {currency.format(latest.revenue)}, {latest.transactions}{" "}
            transactions, {latest.unitsSold} units.
          </p>
        </>
      )}
    </div>
  );
}

function InventorySummary() {
  const { data, isPending } = useDashboardInventory();

  return (
    <div className="metrics-panel">
      <h3>Inventory</h3>
      {isPending && <p>Loading inventory…</p>}
      {!isPending && !data && <p>Inventory is unavailable.</p>}
      {data && data.length === 0 && <p>No inventory snapshot yet.</p>}
      {data && data.length > 0 && (
        <ul>
          {data.map((item) => (
            <li key={item.category}>
              {item.category}: {item.quantity}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
