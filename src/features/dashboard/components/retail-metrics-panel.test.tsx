import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "../../../providers/query-provider";
import { RetailMetricsPanel } from "./retail-metrics-panel";

const recordedAt = new Date().toISOString();

const metrics = {
  sales: [
    {
      timestamp: recordedAt,
      revenue: 9600,
      transactions: 52,
      unitsSold: 64,
    },
  ],
  inventory: [{ category: "Produce", quantity: 425 }],
  lastUpdated: recordedAt,
};

function renderPanel() {
  return render(
    <QueryProvider>
      <RetailMetricsPanel />
    </QueryProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("RetailMetricsPanel", () => {
  it("loads one shared response and keeps manual refresh available while paused", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(metrics), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    renderPanel();

    expect(await screen.findByText("Polling every 5 seconds")).toBeInTheDocument();
    expect(screen.getByText("Produce: 425")).toBeInTheDocument();
    expect(screen.getByText(/52 transactions/)).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByLabelText("Polling interval"), { target: { value: "10000" } });
    expect(screen.getByText("Polling every 10 seconds")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByRole("button", { name: "Resume" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Polling is paused.", { selector: "span" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(screen.getByText("Produce: 425")).toBeInTheDocument();
  });
});
