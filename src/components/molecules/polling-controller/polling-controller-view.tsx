import { Pause, Play, RefreshCw } from "lucide-react";
import { Button } from "../../atoms/button";
import { Label } from "../../atoms/label";
import { pollingControllerMessages as messages } from "./messages";
import type { PollingControllerViewProps } from "./properties";

export function PollingControllerView({
  fieldId,
  interval,
  isPaused,
  options,
  onIntervalChange,
  onPauseChange,
  onRefresh,
}: PollingControllerViewProps) {
  return (
    <div className="polling-controller">
      <div className="form-field">
        <Label htmlFor={fieldId}>{messages.intervalLabel}</Label>
        <select
          id={fieldId}
          className="input"
          value={String(interval)}
          onChange={(event) => onIntervalChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <Button
        type="button"
        variant="secondary"
        className="button-icon"
        aria-pressed={isPaused}
        aria-label={isPaused ? messages.resume : messages.pause}
        onClick={onPauseChange}
      >
        {isPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </Button>
      <Button
        type="button"
        variant="secondary"
        className="button-icon"
        aria-label={messages.refresh}
        onClick={onRefresh}
      >
        <RefreshCw size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}
