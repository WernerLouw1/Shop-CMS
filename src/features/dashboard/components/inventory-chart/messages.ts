import type { ChartReadState } from "../../utils/chart-state";

export const inventoryChartMessages: Record<ChartReadState, string> = {
  loading: "Loading inventory.",
  unavailable: "Inventory is unavailable.",
  empty: "No inventory snapshot yet.",
  refreshing: "Refreshing.",
  retained: "Showing the last successful reading.",
  stale: "The latest reading is more than two minutes old.",
  current: "",
};

export const inventoryChartTable = {
  summary: "Inventory data table",
  caption: "Inventory quantity by category",
  category: "Category",
  quantity: "Quantity",
} as const;
