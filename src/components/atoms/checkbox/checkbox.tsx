import { CheckboxView } from "./checkbox-view";
import type { CheckboxProps } from "./properties";

export function Checkbox(props: CheckboxProps) {
  return <CheckboxView {...props} />;
}
