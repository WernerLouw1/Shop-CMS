import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PollingController } from "./polling-controller";

describe("PollingController", () => {
  it("changes the interval, pauses, and refreshes from the controls", () => {
    const onIntervalChange = vi.fn();
    const onPauseChange = vi.fn();
    const onRefresh = vi.fn();
    render(
      <PollingController
        interval={5000}
        isPaused={false}
        onIntervalChange={onIntervalChange}
        onPauseChange={onPauseChange}
        onRefresh={onRefresh}
      />,
    );

    fireEvent.change(screen.getByLabelText("Polling interval"), { target: { value: "30000" } });
    expect(onIntervalChange).toHaveBeenCalledWith(30_000);

    const pause = screen.getByRole("button", { name: "Pause" });
    expect(pause).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(pause);
    expect(onPauseChange).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it("keeps refresh available while polling is paused", () => {
    const onRefresh = vi.fn();
    render(
      <PollingController
        interval={5000}
        isPaused
        onIntervalChange={vi.fn()}
        onPauseChange={vi.fn()}
        onRefresh={onRefresh}
      />,
    );

    const resume = screen.getByRole("button", { name: "Resume" });
    expect(resume).toHaveAttribute("aria-pressed", "true");
    expect(resume).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onRefresh).toHaveBeenCalledOnce();
  });
});
