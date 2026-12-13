import { useCallback, useEffect, useRef, useState } from "react";
import type { ProfilerOnRenderCallback } from "react";
import { BaselineCharts } from "./baseline-charts";
import { OptimisedCharts } from "./optimised-charts";
import { PerformanceBenchView } from "./performance-bench-view";
import type { BenchStats, PerformanceMode } from "./properties";
import { REPLAY_INTERVAL_MS } from "./utils/replay-fixture";

const EMPTY_STATS: BenchStats = {
  salesUpdates: 0,
  inventoryUpdates: 0,
  durations: [],
  lastDuration: null,
};

export function PerformanceBench() {
  const [mode, setMode] = useState<PerformanceMode>("baseline");
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const stats = useRef<BenchStats>({ ...EMPTY_STATS, durations: [] });
  const [shown, setShown] = useState<BenchStats>(EMPTY_STATS);

  const onRender = useCallback<ProfilerOnRenderCallback>((id, phase, actualDuration) => {
    if (phase !== "update") return;
    if (id.endsWith("sales")) stats.current.salesUpdates += 1;
    if (id.endsWith("inventory")) stats.current.inventoryUpdates += 1;
    if (id === "baseline" || id === "optimised") {
      const durations = stats.current.durations;
      durations.push(actualDuration);
      if (durations.length > 10) durations.shift();
      stats.current.lastDuration = actualDuration;
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = stats.current;
      setShown({
        salesUpdates: current.salesUpdates,
        inventoryUpdates: current.inventoryUpdates,
        durations: [...current.durations],
        lastDuration: current.lastDuration,
      });
      setStep((currentStep) => currentStep + 1);
    }, REPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [run]);

  const reset = (nextMode = mode) => {
    stats.current = { salesUpdates: 0, inventoryUpdates: 0, durations: [], lastDuration: null };
    setShown({ salesUpdates: 0, inventoryUpdates: 0, durations: [], lastDuration: null });
    setStep(0);
    setMode(nextMode);
    setRun((current) => current + 1);
  };

  const charts =
    mode === "baseline" ? (
      <BaselineCharts key={run} step={step} onRender={onRender} />
    ) : (
      <OptimisedCharts key={run} step={step} onRender={onRender} />
    );

  return (
    <PerformanceBenchView
      mode={mode}
      step={step}
      stats={shown}
      onModeChange={(nextMode) => reset(nextMode)}
      onReset={() => reset()}
    >
      {charts}
    </PerformanceBenchView>
  );
}
