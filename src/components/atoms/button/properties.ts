import type { ButtonHTMLAttributes } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
}

export interface ButtonViewProps extends Omit<ButtonProps, "loading" | "variant" | "className"> {
  variant: NonNullable<ButtonProps["variant"]>;
  className: string;
  busy: boolean;
}
