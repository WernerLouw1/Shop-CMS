import { pollingIntervalOptions } from "./polling-controller.utils";
import { PollingControllerView } from "./polling-controller-view";
import type { PollingControllerProps } from "./properties";

export function PollingController({
  id = "polling-interval",
  interval,
  isPaused,
  onIntervalChange,
  onPauseChange,
  onRefresh,
}: PollingControllerProps) {
  return (
    <PollingControllerView
      fieldId={id}
      interval={interval}
      isPaused={isPaused}
      options={pollingIntervalOptions}
      onIntervalChange={(value) => onIntervalChange(Number(value))}
      onPauseChange={() => onPauseChange(!isPaused)}
      onRefresh={onRefresh}
    />
  );
}
