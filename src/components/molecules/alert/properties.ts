import type { ReactNode } from "react";

export interface AlertProps {
  tone: "success" | "error";
  children: ReactNode;
  onClose?: () => void;
}

export interface AlertViewProps extends AlertProps {}
