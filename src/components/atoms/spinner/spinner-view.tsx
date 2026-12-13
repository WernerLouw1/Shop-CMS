import type { SpinnerViewProps } from "./properties";

export function SpinnerView({ label }: SpinnerViewProps) {
  return <span className="spinner" role="status" aria-label={label} />;
}
