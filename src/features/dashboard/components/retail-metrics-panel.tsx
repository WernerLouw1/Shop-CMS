import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ConnectionStatus } from "../../../components/molecules/connection-status";
import { PollingController } from "../../../components/molecules/polling-controller";
import {
  dashboardMetricsQueryKey,
  dashboardPollingIntervals,
  useDashboardMetricsPolling,
} from "../hooks/use-dashboard-metrics";
import { InventoryChart } from "./inventory-chart";
import { LiveSalesChart } from "./live-sales-chart";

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

  return (
    <>
      <div className="metrics-toolbar">
        <PollingController
          id="retail-metrics-interval"
          interval={intervalMs}
          isPaused={paused}
          onIntervalChange={onIntervalChange}
          onPauseChange={onPausedChange}
          onRefresh={() => {
            void queryClient.refetchQueries({ queryKey: dashboardMetricsQueryKey });
          }}
        />
      </div>
      <div className="metrics-status">
        <ConnectionStatus
          interval={intervalMs}
          isPaused={paused}
          isFetching={metrics.isFetching}
          isRetrying={metrics.isFetching && metrics.failureCount > 0}
          hasError={metrics.isError}
          isFetchPaused={metrics.fetchStatus === "paused"}
          hasData={metrics.data !== undefined}
          lastUpdated={metrics.data?.lastUpdated ?? null}
          lastFetchedAt={metrics.dataUpdatedAt > 0 ? metrics.dataUpdatedAt : null}
        />
      </div>
    </>
  );
}
