import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Alert } from "../../../components/molecules/alert";
import { Button } from "../../../components/atoms/button";
import { Label } from "../../../components/atoms/label";
import {
  dashboardMetricsQueryKey,
  dashboardPollingIntervals,
  useDashboardMetricsPolling,
} from "../hooks/use-dashboard-metrics";
import { formatUtcTime } from "../utils/dashboard-metrics";
import { InventoryChart } from "./inventory-chart";
import { LiveSalesChart } from "./live-sales-chart";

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
        <LiveSalesChart />
        <InventoryChart />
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
        <p>{statusLabel(metrics.isPending, metrics.isError, Boolean(metrics.data), paused, intervalMs)}</p>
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
  isError: boolean,
  hasData: boolean,
  paused: boolean,
  intervalMs: number,
) {
  if (isPending) return "Loading metrics";
  if (isError && hasData) return "Showing the last successful read";
  if (isError) return "Metrics are unavailable";
  if (paused) return "Polling is paused";
  return `Polling every ${intervalMs / 1000} seconds`;
}
