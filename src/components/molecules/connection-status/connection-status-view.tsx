import type { ConnectionStatusViewProps } from "./properties";

export function ConnectionStatusView({
  status,
  label,
  announcement,
  lastFetchedText,
  dataAgeText,
}: ConnectionStatusViewProps) {
  return (
    <div className="connection-status-block">
      <p className={`connection-status connection-status-${status}`}>
        <span className="connection-status-mark" aria-hidden="true" />
        <span>{label}</span>
      </p>
      <p className="connection-meta">{lastFetchedText}</p>
      <p className="connection-meta">{dataAgeText}</p>
      <div className="visually-hidden" role="status">
        {announcement}
      </div>
    </div>
  );
}
