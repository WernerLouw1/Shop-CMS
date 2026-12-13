export interface MetricsControlsProps {
  intervalMs: number;
  paused: boolean;
  onIntervalChange: (intervalMs: number) => void;
  onPausedChange: (paused: boolean) => void;
}
