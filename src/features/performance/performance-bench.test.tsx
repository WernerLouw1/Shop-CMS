import type { ProfilerOnRenderCallback } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BaselineCharts } from "./baseline-charts";
import { OptimisedCharts } from "./optimised-charts";
import { PerformanceBench } from "./performance-bench";

function updates(onRender: ReturnType<typeof vi.fn>, id: string) {
  return onRender.mock.calls.filter((call) => call[0] === id && call[1] !== "mount");
}

describe("chart commits", () => {
  it("renders the baseline inventory chart when only sales has changed", () => {
    const onRender = vi.fn<ProfilerOnRenderCallback>();
    const view = render(<BaselineCharts step={0} onRender={onRender} />);
    onRender.mockClear();
    view.rerender(<BaselineCharts step={1} onRender={onRender} />);

    expect(updates(onRender, "baseline-sales")).toHaveLength(1);
    expect(updates(onRender, "baseline-inventory")).toHaveLength(1);
  });

  it("skips the optimised inventory chart when its series is unchanged", () => {
    const onRender = vi.fn<ProfilerOnRenderCallback>();
    const view = render(<OptimisedCharts step={0} onRender={onRender} />);
    onRender.mockClear();
    view.rerender(<OptimisedCharts step={1} onRender={onRender} />);

    expect(updates(onRender, "optimised-sales")).toHaveLength(1);
    expect(updates(onRender, "optimised-inventory")).toHaveLength(0);
  });

  it("renders the optimised inventory chart when the series changes", () => {
    const onRender = vi.fn<ProfilerOnRenderCallback>();
    const view = render(<OptimisedCharts step={9} onRender={onRender} />);
    onRender.mockClear();
    view.rerender(<OptimisedCharts step={10} onRender={onRender} />);

    expect(updates(onRender, "optimised-inventory")).toHaveLength(1);
  });
});

describe("PerformanceBench", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("advances every second and resets to the opening step", () => {
    vi.useFakeTimers();
    render(<PerformanceBench />);
    expect(screen.getByText("Step 0")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Baseline" })).toHaveAttribute("aria-pressed", "true");

    act(() => {
      vi.advanceTimersByTime(1_000);
    });
    expect(screen.getByText("Step 1")).toBeInTheDocument();

    act(() => {
      screen.getByRole("button", { name: "Reset replay" }).click();
    });
    expect(screen.getByText("Step 0")).toBeInTheDocument();
  });
});
