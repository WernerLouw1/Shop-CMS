import type { ChartSeries } from "../../components/organisms/line-chart/properties";
import { performanceMessages as messages } from "./messages";

export const salesSeriesConfig: readonly ChartSeries[] = [
  { key: "revenue", label: messages.revenue, color: "var(--chart-sales-stroke)" },
];

export const inventorySeriesConfig: readonly ChartSeries[] = [
  { key: "quantity", label: messages.units, color: "var(--chart-inventory-stroke)" },
];
