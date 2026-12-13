import { BadgeView } from "./badge-view";
import type { BadgeProps } from "./properties";

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return <BadgeView tone={tone}>{children}</BadgeView>;
}
