import { dashboardMetricsSchema, type DashboardMetrics } from "../schemas/dashboard-metrics";

export class DashboardMetricsRequestError extends Error {
  constructor() {
    super("Metrics are unavailable.");
    this.name = "DashboardMetricsRequestError";
  }
}

export async function fetchDashboardMetrics(signal?: AbortSignal): Promise<DashboardMetrics> {
  const response = await fetch("/api/dashboard/metrics", {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new DashboardMetricsRequestError();
  return dashboardMetricsSchema.parse(await response.json());
}
