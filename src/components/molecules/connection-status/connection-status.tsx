import { useState } from "react";
import {
  connectionStatusLabel,
  formatDataAge,
  formatFetchedAt,
  resolveConnectionStatus,
} from "./connection-status.utils";
import { ConnectionStatusView } from "./connection-status-view";
import { connectionStatusMessages as messages } from "./messages";
import type { ConnectionState, ConnectionStatusProps } from "./properties";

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
