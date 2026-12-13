import { describe, expect, it } from "vitest";
import { toChronologicalSales } from "./sales-series";

describe("toChronologicalSales", () => {
  it("maps stored rows and puts the oldest reading first", () => {
    const sales = toChronologicalSales([
      {
        sk: "2026-12-13T14:16:20.000Z",
        revenue: 9_620,
        transactions: 54,
        unitsSold: 66,
      },
      {
        sk: "2026-12-13T14:16:00.000Z",
        revenue: 9_600,
        transactions: 52,
        unitsSold: 64,
      },
    ]);

    expect(sales).toEqual([
      {
        timestamp: "2026-12-13T14:16:00.000Z",
        revenue: 9_600,
        transactions: 52,
        unitsSold: 64,
      },
      {
        timestamp: "2026-12-13T14:16:20.000Z",
        revenue: 9_620,
        transactions: 54,
        unitsSold: 66,
      },
    ]);
  });
});
