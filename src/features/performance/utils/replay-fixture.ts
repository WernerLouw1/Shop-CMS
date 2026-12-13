import type { InventoryPoint, SalesPoint } from "../properties";

export const REPLAY_INTERVAL_MS = 1_000;
export const POINT_COUNT = 3_000;
export const INVENTORY_EVERY = 10;

const ORIGIN_MS = Date.parse("2026-12-13T12:00:00.000Z");
const inventoryCache = new Map<number, InventoryPoint[]>();

export function inventoryRevision(step: number) {
  return Math.floor(step / INVENTORY_EVERY);
}

export function salesSeries(step: number): SalesPoint[] {
  const start = step - POINT_COUNT + 1;
  return Array.from({ length: POINT_COUNT }, (_, offset) => salesPoint(start + offset));
}

export function inventorySeries(step: number): InventoryPoint[] {
  const revision = inventoryRevision(step);
  const cached = inventoryCache.get(revision);
  if (cached) return cached;
  const series = Array.from({ length: POINT_COUNT }, (_, index) => inventoryPoint(index, revision));
  inventoryCache.set(revision, series);
  return series;
}

function salesPoint(index: number): SalesPoint {
  const wave = Math.sin(index / 18) * 1_200 + Math.sin(index / 5) * 350;
  return {
    timestamp: new Date(ORIGIN_MS + index * REPLAY_INTERVAL_MS).toISOString(),
    revenue: Math.round(9_000 + wave),
  };
}

function inventoryPoint(index: number, revision: number): InventoryPoint {
  const wave = Math.sin((index + revision * 6) / 14) * 90;
  return {
    timestamp: new Date(ORIGIN_MS + index * REPLAY_INTERVAL_MS).toISOString(),
    quantity: Math.round(420 + revision * 30 + wave),
  };
}
