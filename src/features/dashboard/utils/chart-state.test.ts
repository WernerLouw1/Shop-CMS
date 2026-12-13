import { describe, expect, it } from "vitest";
import { chartReadState, sourceIsStale } from "./chart-state";

const ready = {
  isPending: false,
  isFetching: false,
  isError: false,
  isStale: false,
  count: 3,
};

describe("chartReadState", () => {
  it("keeps a chart in place while a later read is in flight", () => {
    expect(chartReadState({ ...ready, isFetching: true })).toBe("refreshing");
  });

  it("keeps the last reading when a later read fails", () => {
    expect(chartReadState({ ...ready, isError: true })).toBe("retained");
  });

  it("reports an empty window separately from a failed read", () => {
    expect(chartReadState({ ...ready, count: 0 })).toBe("empty");
    expect(chartReadState({ ...ready, count: undefined, isError: true })).toBe("unavailable");
  });

  it("reports stale data after it has been shown", () => {
    expect(chartReadState({ ...ready, isStale: true })).toBe("stale");
    expect(chartReadState({ ...ready, isPending: true, count: undefined })).toBe("loading");
  });

  it("treats a reading older than two minutes as stale", () => {
    const recent = new Date(Date.now() - 30_000).toISOString();
    const old = new Date(Date.now() - 3 * 60 * 1000).toISOString();
    expect(sourceIsStale(recent)).toBe(false);
    expect(sourceIsStale(old)).toBe(true);
    expect(sourceIsStale(null)).toBe(false);
  });
});
