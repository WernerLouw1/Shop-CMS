import { LabelView } from "./label-view";
import type { LabelProps } from "./properties";

export function Label(props: LabelProps) {
  return <LabelView {...props} />;
}
