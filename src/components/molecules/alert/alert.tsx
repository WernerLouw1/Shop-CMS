import { AlertView } from "./alert-view";
import type { AlertProps } from "./properties";

export function Alert(props: AlertProps) {
  return <AlertView {...props} />;
}
