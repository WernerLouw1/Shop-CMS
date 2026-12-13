import { InputView } from "./input-view";
import type { InputProps } from "./properties";

export function Input({ error, className = "", ...props }: InputProps) {
  return <InputView error={error} className={className} {...props} />;
}
