import { FormField } from "../form-field";
import type { SelectFieldViewProps } from "./properties";

export function SelectFieldView({
  label,
  options,
  error,
  placeholder,
  fieldId,
  ...props
}: SelectFieldViewProps) {
  return (
    <FormField label={label} id={fieldId} error={error}>
      <select
        id={fieldId}
        className={`input ${error ? "input-error" : ""}`}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
