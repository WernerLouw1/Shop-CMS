const STALE_SOURCE_MS = 2 * 60 * 1000;

const utcTime = new Intl.DateTimeFormat("en-ZA", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

export type ConnectionState =
  | "connected"
  | "refreshing"
  | "retrying"
  | "disconnected"
  | "paused"
  | "stale";

export interface ConnectionSignals {
  isPaused: boolean;
  isFetching: boolean;
  isRetrying: boolean;
  hasError: boolean;
  isFetchPaused: boolean;
  hasData: boolean;
  lastUpdated: string | null;
}

export function resolveConnectionStatus(signals: ConnectionSignals, now = Date.now()): ConnectionState {
  if (signals.isFetching && signals.isRetrying) return "retrying";
  if (signals.isFetching) return "refreshing";
  if (signals.isPaused) return "paused";
  if (signals.isFetchPaused || signals.hasError) return "disconnected";
  if (sourceIsStale(signals.lastUpdated, now)) return "stale";
  return "connected";
}

function sourceIsStale(timestamp: string | null, now = Date.now()) {
  if (!timestamp) return false;
  const parsed = Date.parse(timestamp);
  if (Number.isNaN(parsed)) return false;
  return now - parsed > STALE_SOURCE_MS;
}

export function formatFetchedAt(value: number | null) {
  if (value === null || value <= 0) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${utcTime.format(date)} UTC`;
}

export function formatDataAge(timestamp: string | null, now = Date.now()) {
  if (!timestamp) return null;
  const parsed = Date.parse(timestamp);
  if (Number.isNaN(parsed)) return null;
  const seconds = Math.max(0, Math.floor((now - parsed) / 1000));
  if (seconds < 60) return quantity(seconds, "second");
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return quantity(minutes, "minute");
  return quantity(Math.floor(minutes / 60), "hour");
}

function quantity(value: number, unit: string) {
  return `${value} ${unit}${value === 1 ? "" : "s"}`;
}
