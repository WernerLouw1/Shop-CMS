export const pollingIntervals = [5_000, 10_000, 30_000, 60_000] as const;

export interface PollingControllerProps {
  id?: string;
  interval: number;
  isPaused: boolean;
  onIntervalChange: (interval: number) => void;
  onPauseChange: (isPaused: boolean) => void;
  onRefresh: () => void;
}

export interface PollingControllerViewProps {
  fieldId: string;
  interval: number;
  isPaused: boolean;
  options: { value: string; label: string }[];
  onIntervalChange: (interval: string) => void;
  onPauseChange: () => void;
  onRefresh: () => void;
}
