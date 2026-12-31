import type { ReactNode } from "react";

interface FormInputProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  autoComplete?: string;
  min?: string | number;
  max?: string | number;
  rightSlot?: ReactNode;
}

export function FormInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  helperText,
  required = false,
  autoComplete,
  min,
  max,
  rightSlot,
}: FormInputProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-charcoal"
      >
        {label}
        {required && <span className="ml-0.5 text-forest">*</span>}
      </label>

      <div
        className={`flex items-center rounded-md border bg-surface transition-colors focus-within:border-forest ${
          error ? "border-charcoal" : "border-sage/35"
        }`}
      >
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          min={min}
          max={max}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${id}-error` : helperText ? `${id}-helper` : undefined
          }
          className="w-full rounded-md bg-transparent px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none"
        />
        {rightSlot && <div className="pr-2">{rightSlot}</div>}
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-charcoal">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-xs text-charcoal/60">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
