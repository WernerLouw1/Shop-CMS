import type { ReactNode } from "react";

export interface StatCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone?: "primary" | "success" | "warning" | "danger";
  detail: string;
}

export interface StatCardViewProps extends StatCardProps {
  tone: NonNullable<StatCardProps["tone"]>;
}
