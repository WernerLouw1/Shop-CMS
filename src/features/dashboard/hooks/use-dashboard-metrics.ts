import { useQuery, type NotifyOnChangeProps, type QueryFunctionContext } from "@tanstack/react-query";
import { fetchDashboardMetrics } from "../services/dashboard-metrics";
import { selectInventory, selectLastUpdated, selectSales } from "../utils/dashboard-metrics";

export const dashboardMetricsQueryKey = ["dashboard", "metrics"] as const;

export const dashboardPollingIntervals = [5_000, 10_000, 30_000, 60_000] as const;

const valueNotifyProps: NotifyOnChangeProps = ["data", "error", "isPending", "isError", "status"];
const statusNotifyProps: NotifyOnChangeProps = [
  "data",
  "error",
  "isPending",
  "isError",
  "isFetching",
  "isStale",
  "status",
  "fetchStatus",
];

type DashboardQueryWatch = "values" | "status";

function dashboardMetricsQueryFn({
  signal,
}: QueryFunctionContext<typeof dashboardMetricsQueryKey>) {
  return fetchDashboardMetrics(signal);
}

const sharedQuery = {
  queryKey: dashboardMetricsQueryKey,
  queryFn: dashboardMetricsQueryFn,
  retry: 2,
  staleTime: 4_000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchIntervalInBackground: false,
  refetchOnMount: false,
  structuralSharing: true as const,
};

export function useDashboardMetricsPolling(intervalMs: number, paused: boolean) {
  return useQuery({
    ...sharedQuery,
    refetchInterval: paused ? false : intervalMs,
  });
}

export function useDashboardSales(watch: DashboardQueryWatch = "values") {
  return useQuery({
    ...sharedQuery,
    refetchInterval: false,
    select: selectSales,
    notifyOnChangeProps: watch === "status" ? statusNotifyProps : valueNotifyProps,
  });
}

export function useDashboardInventory(watch: DashboardQueryWatch = "values") {
  return useQuery({
    ...sharedQuery,
    refetchInterval: false,
    select: selectInventory,
    notifyOnChangeProps: watch === "status" ? statusNotifyProps : valueNotifyProps,
  });
}

export function useDashboardUpdatedAt(watch: DashboardQueryWatch = "values") {
  return useQuery({
    ...sharedQuery,
    refetchInterval: false,
    select: selectLastUpdated,
    notifyOnChangeProps: watch === "status" ? statusNotifyProps : valueNotifyProps,
  });
}
