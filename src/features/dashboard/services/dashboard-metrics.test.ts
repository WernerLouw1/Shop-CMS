import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchDashboardMetrics } from "./dashboard-metrics";

const metrics = {
  sales: [
    {
      timestamp: "2026-12-13T14:16:00.000Z",
      revenue: 9600,
      transactions: 52,
      unitsSold: 64,
    },
  ],
  inventory: [{ category: "Produce", quantity: 425 }],
  lastUpdated: "2026-12-13T14:16:00.000Z",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchDashboardMetrics", () => {
  it("parses a successful response and forwards the abort signal", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(metrics), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    await expect(fetchDashboardMetrics(controller.signal)).resolves.toEqual(metrics);
    expect(fetchMock).toHaveBeenCalledWith("/api/dashboard/metrics", {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  });

  it("rejects a failed response without parsing sample data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "Metrics are unavailable." }), { status: 502 })),
    );

    await expect(fetchDashboardMetrics()).rejects.toThrow("Metrics are unavailable.");
  });
});
