import { pollingControllerMessages as messages } from "./messages";
import { pollingIntervals } from "./properties";

export const pollingIntervalOptions = pollingIntervals.map((interval) => ({
  value: String(interval),
  label: messages.interval(interval / 1000),
}));
