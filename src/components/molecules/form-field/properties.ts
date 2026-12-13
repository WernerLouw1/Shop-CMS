import type { ReactNode } from "react";

export interface FormFieldProps {
  label: string;
  id: string;
  error?: string;
  required?: boolean;
  wide?: boolean;
  hint?: string;
  children: ReactNode;
}

export interface FormFieldViewProps extends FormFieldProps {
  required: boolean;
}
