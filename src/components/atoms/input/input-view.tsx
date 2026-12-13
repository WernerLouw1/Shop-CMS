import type { InputViewProps } from "./properties";

export function InputView({ error, className, ...props }: InputViewProps) {
  return (
    <input
      className={`input ${error ? "input-error" : ""} ${className}`}
      aria-invalid={error || undefined}
      {...props}
    />
  );
}
