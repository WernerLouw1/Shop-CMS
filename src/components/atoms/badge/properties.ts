import type { ReactNode } from "react";

export interface BadgeProps {
  tone?: "success" | "warning" | "danger" | "neutral";
  children: ReactNode;
}

export interface BadgeViewProps extends BadgeProps {
  tone: NonNullable<BadgeProps["tone"]>;
}
