import { forwardRef } from "react";
import { Spinner } from "../spinner";
import { buttonMessages } from "./messages";
import type { ButtonViewProps } from "./properties";

export const ButtonView = forwardRef<HTMLButtonElement, ButtonViewProps>(function ButtonView(
  { variant, className, busy, disabled, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={`button button-${variant} ${className}`}
      disabled={disabled}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy && <Spinner label={buttonMessages.loading} />}
      {children}
    </button>
  );
});
