import type { ProfilerOnRenderCallback, ReactNode } from "react";

export type PerformanceMode = "baseline" | "optimised";

export interface SalesPoint {
  [key: string]: string | number;
  timestamp: string;
  revenue: number;
}

export interface InventoryPoint {
  [key: string]: string | number;
  timestamp: string;
  quantity: number;
}

export interface ChartRenderProps {
  step: number;
  onRender: ProfilerOnRenderCallback;
}

export interface SalesChartProps {
  data: SalesPoint[];
  onRender: ProfilerOnRenderCallback;
}

export interface InventoryChartProps {
  data: InventoryPoint[];
  onRender: ProfilerOnRenderCallback;
}

export interface BenchStats {
  salesUpdates: number;
  inventoryUpdates: number;
  durations: number[];
  lastDuration: number | null;
}

export interface ModeButtonProps {
  mode: PerformanceMode;
  selected: PerformanceMode;
  onSelect: (mode: PerformanceMode) => void;
  label: string;
}

export interface PerformanceBenchViewProps {
  mode: PerformanceMode;
  step: number;
  stats: BenchStats;
  onModeChange: (mode: PerformanceMode) => void;
  onReset: () => void;
  children: ReactNode;
}
