import { useState } from "react";
import { formatDataAge, formatFetchedAt, resolveConnectionStatus, type ConnectionState } from "./connection-state";
import { ConnectionStatusView } from "./connection-status-view";
import { connectionStatusMessages as messages } from "./messages";
import type { ConnectionStatusProps } from "./properties";

const announcedStates = new Set<ConnectionState>(["retrying", "disconnected", "paused", "stale"]);

export function ConnectionStatus({
  interval,
  isPaused,
  isFetching,
  isRetrying,
  hasError,
  isFetchPaused,
  hasData,
  lastUpdated,
  lastFetchedAt,
}: ConnectionStatusProps) {
  const status = resolveConnectionStatus({
    isPaused,
    isFetching,
    isRetrying,
    hasError,
    isFetchPaused,
    hasData,
    lastUpdated,
  });
  const label = connectionStatusLabel(status, interval, hasData);
  const announcement = useStatusAnnouncement(status, label);
  const fetchedAt = formatFetchedAt(lastFetchedAt);
  const dataAge = formatDataAge(lastUpdated);

  return (
    <ConnectionStatusView
      status={status}
      label={label}
      announcement={announcement}
      lastFetchedText={fetchedAt ? messages.lastFetch(fetchedAt) : messages.noFetch}
      dataAgeText={dataAge ? messages.dataAge(dataAge) : messages.noTimestamp}
    />
  );
}

function connectionStatusLabel(status: ConnectionState, interval: number, hasData: boolean) {
  switch (status) {
    case "connected":
      return messages.connected(interval / 1000);
    case "refreshing":
      return hasData ? messages.refreshing : messages.loading;
    case "retrying":
      return messages.retrying;
    case "disconnected":
      return hasData ? messages.retained : messages.unavailable;
    case "paused":
      return messages.paused;
    case "stale":
      return messages.stale;
  }
}

function useStatusAnnouncement(status: ConnectionState, label: string) {
  const [announced, setAnnounced] = useState<{ status: ConnectionState | null; text: string }>({
    status: null,
    text: "",
  });

  if (announced.status !== status) {
    const text = announced.status !== null && announcedStates.has(status) ? label : "";
    setAnnounced({ status, text });
  }

  return announced.text;
}
