export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}

export interface SearchFieldViewProps extends SearchFieldProps {
  placeholder: string;
  label: string;
}
