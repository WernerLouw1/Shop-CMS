export const connectionStatusMessages = {
  connected: (seconds: number) => `Polling every ${seconds} seconds`,
  loading: "Loading metrics.",
  refreshing: "Refreshing.",
  retrying: "Retrying the metrics request.",
  unavailable: "Metrics are unavailable.",
  retained: "The latest refresh failed. Showing the last successful read.",
  paused: "Polling is paused.",
  stale: "The latest reading is more than two minutes old.",
  lastFetch: (value: string) => `Last successful fetch: ${value}`,
  noFetch: "Last successful fetch: none yet",
  dataAge: (value: string) => `Source data age: ${value}`,
  noTimestamp: "Source data age: no stored timestamp",
} as const;
