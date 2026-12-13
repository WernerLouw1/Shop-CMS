import { pollingControllerMessages as messages } from "./messages";
import { PollingControllerView } from "./polling-controller-view";
import { pollingIntervals, type PollingControllerProps } from "./properties";

const options = pollingIntervals.map((interval) => ({
  value: String(interval),
  label: messages.interval(interval / 1000),
}));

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
      options={options}
      onIntervalChange={(value) => onIntervalChange(Number(value))}
      onPauseChange={() => onPauseChange(!isPaused)}
      onRefresh={onRefresh}
    />
  );
}
