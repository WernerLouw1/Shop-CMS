export const pollingControllerMessages = {
  intervalLabel: "Polling interval",
  interval: (seconds: number) => `${seconds} seconds`,
  pause: "Pause",
  resume: "Resume",
  refresh: "Refresh",
} as const;
