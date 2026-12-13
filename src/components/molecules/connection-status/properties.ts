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

export interface ConnectionStatusProps {
  interval: number;
  isPaused: boolean;
  isFetching: boolean;
  isRetrying: boolean;
  hasError: boolean;
  isFetchPaused: boolean;
  hasData: boolean;
  lastUpdated: string | null;
  lastFetchedAt: number | null;
}

export interface ConnectionStatusViewProps {
  status: ConnectionState;
  label: string;
  announcement: string;
  lastFetchedText: string;
  dataAgeText: string;
}
