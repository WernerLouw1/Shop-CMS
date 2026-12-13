export type ChartReadState =
  | "loading"
  | "unavailable"
  | "empty"
  | "refreshing"
  | "retained"
  | "stale"
  | "current";

export function chartReadState({
  isPending,
  isFetching,
  isError,
  isStale,
  count,
}: {
  isPending: boolean;
  isFetching: boolean;
  isError: boolean;
  isStale: boolean;
  count: number | undefined;
}): ChartReadState {
  if (isPending) return "loading";
  if (count === undefined) return isError ? "unavailable" : "loading";
  if (count === 0) return isError ? "unavailable" : "empty";
  if (isFetching) return "refreshing";
  if (isError) return "retained";
  if (isStale) return "stale";
  return "current";
}

const STALE_SOURCE_MS = 2 * 60 * 1000;

export function sourceIsStale(timestamp: string | null | undefined) {
  if (!timestamp) return false;
  return Date.now() - Date.parse(timestamp) > STALE_SOURCE_MS;
}
