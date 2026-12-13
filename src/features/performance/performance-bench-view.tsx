import { Button } from "../../components/atoms/button";
import { performanceMessages as messages } from "./messages";
import type { ModeButtonProps, PerformanceBenchViewProps } from "./properties";
import { averageCommit, formatCommit } from "./utils/chart-format";
import { POINT_COUNT } from "./utils/replay-fixture";

export function PerformanceBenchView({
  mode,
  step,
  stats,
  onModeChange,
  onReset,
  children,
}: PerformanceBenchViewProps) {
  const average = averageCommit(stats.durations);

  return (
    <section className="table-card metrics-card" aria-labelledby="performance-bench-heading">
      <div className="card-header">
        <div>
          <h2 id="performance-bench-heading">{messages.heading}</h2>
          <p>{messages.summary}</p>
        </div>
      </div>
      <div className="metrics-toolbar">
        <div className="performance-switch" role="group" aria-label={messages.implementation}>
          <ModeButton mode="baseline" selected={mode} onSelect={onModeChange} label={messages.baseline} />
          <ModeButton mode="optimised" selected={mode} onSelect={onModeChange} label={messages.optimised} />
        </div>
        <Button type="button" variant="secondary" onClick={onReset}>
          {messages.reset}
        </Button>
      </div>
      <div className="metrics-status">
        <p>{mode === "baseline" ? messages.baselineNote : messages.optimisedNote}</p>
        <p>{messages.profilerHint}</p>
        <p>{messages.step(step)}</p>
        <p>{messages.cadence(POINT_COUNT)}</p>
        <p>{messages.salesCommits(stats.salesUpdates)}</p>
        <p>{messages.inventoryCommits(stats.inventoryUpdates)}</p>
        <p>{stats.lastDuration === null ? messages.waitingForLast : messages.lastCommit(formatCommit(stats.lastDuration))}</p>
        <p>{average === null ? messages.waiting : messages.averageCommit(formatCommit(average), stats.durations.length)}</p>
      </div>
      {children}
    </section>
  );
}

function ModeButton({ mode, selected, onSelect, label }: ModeButtonProps) {
  const active = mode === selected;
  return (
    <Button
      type="button"
      variant={active ? "primary" : "secondary"}
      aria-pressed={active}
      onClick={() => onSelect(mode)}
    >
      {label}
    </Button>
  );
}
