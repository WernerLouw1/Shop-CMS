import type { DashboardMetrics } from "../schemas/dashboard-metrics";

export function selectSales(metrics: DashboardMetrics) {
  return metrics.sales;
}

export function selectInventory(metrics: DashboardMetrics) {
  return metrics.inventory;
}

const utcTime = new Intl.DateTimeFormat("en-ZA", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

export function formatUtcTime(value: string | number) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return `${utcTime.format(date)} UTC`;
}
