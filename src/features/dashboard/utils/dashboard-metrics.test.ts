import { describe, expect, it } from "vitest";
import { formatZar } from "./dashboard-metrics";

describe("formatZar", () => {
  it("formats rand without cents", () => {
    expect(formatZar(9_000).replace(/\u00a0/g, " ")).toBe("R 9 000");
    expect(formatZar(10_575).replace(/\u00a0/g, " ")).toBe("R 10 575");
  });
});
