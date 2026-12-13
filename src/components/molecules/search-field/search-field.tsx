import { searchFieldMessages } from "./messages";
import type { SearchFieldProps } from "./properties";
import { SearchFieldView } from "./search-field-view";

export function SearchField({
  placeholder = searchFieldMessages.placeholder,
  label = searchFieldMessages.label,
  ...props
}: SearchFieldProps) {
  return <SearchFieldView {...props} placeholder={placeholder} label={label} />;
}
