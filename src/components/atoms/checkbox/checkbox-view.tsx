import type { CheckboxViewProps } from "./properties";

export function CheckboxView({ label, description, ...props }: CheckboxViewProps) {
  return (
    <label className="checkbox-row">
      <input type="checkbox" {...props} />
      <span className="checkbox-control" aria-hidden="true" />
      <span>
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
    </label>
  );
}
