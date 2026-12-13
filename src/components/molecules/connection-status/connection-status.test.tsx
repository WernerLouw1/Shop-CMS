import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { formatDataAge, formatFetchedAt, resolveConnectionStatus } from "./connection-status.utils";
import { ConnectionStatus } from "./connection-status";
import type { ConnectionSignals, ConnectionStatusProps } from "./properties";

const now = Date.parse("2026-12-13T17:02:00.000Z");
const fresh = Date.now();

const signals: ConnectionSignals = {
  isPaused: false,
  isFetching: false,
  isRetrying: false,
  hasError: false,
  isFetchPaused: false,
  hasData: true,
  lastUpdated: "2026-12-13T17:02:00.000Z",
};

const props: ConnectionStatusProps = {
  interval: 5000,
  isPaused: false,
  isFetching: false,
  isRetrying: false,
  hasError: false,
  isFetchPaused: false,
  hasData: true,
  lastUpdated: new Date(fresh).toISOString(),
  lastFetchedAt: fresh,
};

describe("resolveConnectionStatus", () => {
  it("prefers an in-flight retry over a healthy connection", () => {
    expect(resolveConnectionStatus({ ...signals, isFetching: true, isRetrying: true }, now)).toBe("retrying");
    expect(resolveConnectionStatus({ ...signals, isFetching: true }, now)).toBe("refreshing");
  });

  it("keeps a user pause ahead of a failed or old reading", () => {
    expect(
      resolveConnectionStatus(
        { ...signals, isPaused: true, hasError: true, lastUpdated: "2026-12-13T16:00:00.000Z" },
        now,
      ),
    ).toBe("paused");
  });

  it("reports a failed read and a paused fetch as disconnected", () => {
    expect(resolveConnectionStatus({ ...signals, hasError: true, hasData: false }, now)).toBe("disconnected");
    expect(resolveConnectionStatus({ ...signals, hasError: true }, now)).toBe("disconnected");
    expect(resolveConnectionStatus({ ...signals, isFetchPaused: true }, now)).toBe("disconnected");
  });

  it("marks stored data older than two minutes as stale", () => {
    expect(resolveConnectionStatus({ ...signals, lastUpdated: "2026-12-13T16:59:00.000Z" }, now)).toBe("stale");
    expect(resolveConnectionStatus(signals, now)).toBe("connected");
  });
});

describe("connection timestamps", () => {
  it("formats the last fetch in UTC and the age of the stored reading", () => {
    expect(formatFetchedAt(now)).toBe("17:02:00 UTC");
    expect(formatFetchedAt(null)).toBeNull();
    expect(formatDataAge("2026-12-13T17:01:17.000Z", now)).toBe("43 seconds");
    expect(formatDataAge("2026-12-13T16:59:00.000Z", now)).toBe("3 minutes");
    expect(formatDataAge(null, now)).toBeNull();
  });
});

describe("ConnectionStatus", () => {
  it("shows the polling cadence without announcing a routine refresh", () => {
    const view = render(<ConnectionStatus {...props} />);
    expect(screen.getByText("Polling every 5 seconds")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("");

    view.rerender(<ConnectionStatus {...props} isFetching />);
    expect(screen.getByText("Refreshing.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("announces a retry, a pause, and a stale reading once", () => {
    const view = render(<ConnectionStatus {...props} />);

    view.rerender(<ConnectionStatus {...props} isFetching isRetrying />);
    expect(screen.getByRole("status")).toHaveTextContent("Retrying the metrics request.");

    view.rerender(<ConnectionStatus {...props} isPaused />);
    expect(screen.getByRole("status")).toHaveTextContent("Polling is paused.");

    view.rerender(
      <ConnectionStatus {...props} lastUpdated={new Date(fresh - 3 * 60 * 1000).toISOString()} />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("The latest reading is more than two minutes old.");
  });

  it("keeps the last reading visible in the status when a later request fails", () => {
    render(<ConnectionStatus {...props} hasError />);
    expect(
      screen.getByText("The latest refresh failed. Showing the last successful read."),
    ).toBeInTheDocument();
    expect(screen.getByText(/Last successful fetch:/)).toBeInTheDocument();
  });
});
