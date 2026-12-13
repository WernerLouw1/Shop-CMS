import type { DashboardMetrics } from "../schemas/dashboard-metrics";

export function selectSales(metrics: DashboardMetrics) {
  return metrics.sales;
}

export function selectInventory(metrics: DashboardMetrics) {
  return metrics.inventory;
}

export function selectLastUpdated(metrics: DashboardMetrics) {
  return metrics.lastUpdated;
}

const utcTime = new Intl.DateTimeFormat("en-ZA", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

const utcClock = new Intl.DateTimeFormat("en-ZA", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

const zar = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  maximumFractionDigits: 0,
});

export function formatUtcTime(value: string | number) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return `${utcTime.format(date)} UTC`;
}

export function formatUtcClock(value: string | number) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return utcClock.format(date);
}

export function formatZar(value: number) {
  return zar.format(value);
}
