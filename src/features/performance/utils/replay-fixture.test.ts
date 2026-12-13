import { describe, expect, it } from "vitest";
import { INVENTORY_EVERY, POINT_COUNT, inventorySeries, salesSeries } from "./replay-fixture";

describe("replay fixture", () => {
  it("repeats the same sales values for the same step", () => {
    const first = salesSeries(4);
    const second = salesSeries(4);
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
    expect(first).toHaveLength(POINT_COUNT);
  });

  it("moves the sales window on every step", () => {
    const current = salesSeries(2);
    const next = salesSeries(3);
    expect(current[current.length - 1].timestamp).not.toBe(next[next.length - 1].timestamp);
  });

  it("keeps the same inventory series until the tenth step", () => {
    const opening = inventorySeries(0);
    expect(inventorySeries(1)).toBe(opening);
    expect(inventorySeries(INVENTORY_EVERY - 1)).toBe(opening);
    expect(inventorySeries(INVENTORY_EVERY)).not.toBe(opening);
    expect(inventorySeries(INVENTORY_EVERY)).toHaveLength(POINT_COUNT);
  });
});
