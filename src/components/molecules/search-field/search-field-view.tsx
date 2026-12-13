import { Search, X } from "lucide-react";
import { searchFieldMessages } from "./messages";
import type { SearchFieldViewProps } from "./properties";

export function SearchFieldView({ value, onChange, placeholder, label }: SearchFieldViewProps) {
  return (
    <div className="search-field">
      <Search size={18} aria-hidden="true" />
      <input
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" aria-label={searchFieldMessages.clear} onClick={() => onChange("")}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}
