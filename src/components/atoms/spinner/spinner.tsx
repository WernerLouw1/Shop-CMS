import { spinnerMessages } from "./messages";
import type { SpinnerProps } from "./properties";
import { SpinnerView } from "./spinner-view";

export function Spinner({ label = spinnerMessages.loading }: SpinnerProps) {
  return <SpinnerView label={label} />;
}
