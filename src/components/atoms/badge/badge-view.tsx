import type { BadgeViewProps } from "./properties";

export function BadgeView({ tone, children }: BadgeViewProps) {
  return (
    <span className={`badge badge-${tone}`}>
      <span className="badge-dot" aria-hidden="true" />
      {children}
    </span>
  );
}
