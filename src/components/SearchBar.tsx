import { CloseIcon, MapPinIcon, SearchIcon } from "./Icons";

interface SearchBarProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: "search" | "location";
}

export function SearchBar({
  id,
  label,
  value,
  onChange,
  placeholder,
  icon = "search",
}: SearchBarProps) {
  return (
    <div className="w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex items-center gap-2.5 rounded-md border border-sage/35 bg-surface px-3.5 py-2.5 focus-within:border-forest">
        {icon === "location" ? (
          <MapPinIcon className="h-4 w-4 shrink-0 text-sage" />
        ) : (
          <SearchIcon className="h-4 w-4 shrink-0 text-sage" />
        )}
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={`Clear ${label.toLowerCase()}`}
            className="rounded p-0.5 text-charcoal/55 transition-colors hover:bg-pale-sage hover:text-charcoal"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
