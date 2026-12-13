import { labelMessages } from "./messages";
import type { LabelViewProps } from "./properties";

export function LabelView({ required, children, ...props }: LabelViewProps) {
  return (
    <label className="label" {...props}>
      {children}
      {required && (
        <span className="required" aria-hidden="true">
          {" "}
          {labelMessages.requiredMark}
        </span>
      )}
    </label>
  );
}
