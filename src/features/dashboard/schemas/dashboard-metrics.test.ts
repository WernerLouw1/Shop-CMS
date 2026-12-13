import { describe, expect, it } from "vitest";
import { dashboardMetricsSchema } from "./dashboard-metrics";

const validMetrics = {
  sales: [
    {
      timestamp: "2026-12-13T14:16:00.000Z",
      revenue: 9_600,
      transactions: 52,
      unitsSold: 64,
    },
  ],
  inventory: [{ category: "Produce", quantity: 425 }],
  lastUpdated: "2026-12-13T14:16:00.000Z",
};

describe("dashboardMetricsSchema", () => {
  it("accepts a complete metrics payload", () => {
    expect(dashboardMetricsSchema.parse(validMetrics)).toEqual(validMetrics);
  });

  it("rejects a negative inventory quantity", () => {
    const result = dashboardMetricsSchema.safeParse({
      ...validMetrics,
      inventory: [{ category: "Produce", quantity: -1 }],
    });

    expect(result.success).toBe(false);
  });

  it("rejects a sales timestamp that is not a datetime", () => {
    const result = dashboardMetricsSchema.safeParse({
      ...validMetrics,
      sales: [{ ...validMetrics.sales[0], timestamp: "14:16" }],
    });

    expect(result.success).toBe(false);
  });
});
