import type { FormSectionHeaderProps } from "../properties";

export function FormSectionHeader({ icon, title, description }: FormSectionHeaderProps) {
  return (
    <div className="form-section-title">
      <span>{icon}</span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}
