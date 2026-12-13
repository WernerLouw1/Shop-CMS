import type { StatCardProps } from "./properties";
import { StatCardView } from "./stat-card-view";

export function StatCard({ tone = "primary", ...props }: StatCardProps) {
  return <StatCardView {...props} tone={tone} />;
}
