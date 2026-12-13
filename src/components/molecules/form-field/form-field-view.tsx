import { Label } from "../../atoms/label";
import type { FormFieldViewProps } from "./properties";

export function FormFieldView({
  label,
  id,
  error,
  required,
  wide,
  hint,
  children,
}: FormFieldViewProps) {
  return (
    <div className={`form-field ${wide ? "field-wide" : ""}`}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
