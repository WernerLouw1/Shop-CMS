import { FormFieldView } from "./form-field-view";
import type { FormFieldProps } from "./properties";

export function FormField({ required = true, ...props }: FormFieldProps) {
  return <FormFieldView required={required} {...props} />;
}
