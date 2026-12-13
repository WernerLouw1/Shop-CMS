import { selectFieldMessages } from "./messages";
import type { SelectFieldProps } from "./properties";
import { SelectFieldView } from "./select-field-view";

export function SelectField({ id, ...props }: SelectFieldProps) {
  const fieldId = id ?? (typeof props.name === "string" ? props.name : undefined);
  if (!fieldId) throw new Error(selectFieldMessages.missingId);
  return <SelectFieldView {...props} fieldId={fieldId} />;
}
