import type { ChartReadState } from "../../utils/chart-state";

export const salesChartMessages: Record<ChartReadState, string> = {
  loading: "Loading sales.",
  unavailable: "Sales are unavailable.",
  empty: "No sales in this window.",
  refreshing: "Refreshing.",
  retained: "Showing the last successful reading.",
  stale: "The latest reading is more than two minutes old.",
  current: "",
};

export const salesChartTable = {
  summary: "Sales data table",
  caption: "Sales revenue, transactions, and units sold",
  time: "Time",
  revenue: "Revenue",
  transactions: "Transactions",
  units: "Units sold",
} as const;
