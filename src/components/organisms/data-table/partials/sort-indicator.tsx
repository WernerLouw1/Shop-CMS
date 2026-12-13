import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { SortIndicatorProps } from "../properties";

export function SortIndicator({ active, direction }: SortIndicatorProps) {
  if (!active) return <ArrowUpDown size={14} aria-hidden="true" />;
  return direction === "asc" ? (
    <ArrowUp size={14} aria-hidden="true" />
  ) : (
    <ArrowDown size={14} aria-hidden="true" />
  );
}
