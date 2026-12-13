import { forwardRef } from "react";
import { ButtonView } from "./button-view";
import type { ButtonProps } from "./properties";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", loading, className = "", children, disabled, ...props },
  ref,
) {
  return (
    <ButtonView
      ref={ref}
      variant={variant}
      className={className}
      busy={!!loading}
      disabled={disabled || loading}
      {...props}
    >
      {children}
    </ButtonView>
  );
});
