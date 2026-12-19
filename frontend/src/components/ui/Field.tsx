import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type SharedFieldProps = {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
  className?: string;
};

type FieldProps = SharedFieldProps &
  (
    | ({ as: "textarea" } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">)
    | ({ as?: "input" } & Omit<InputHTMLAttributes<HTMLInputElement>, "id">)
  );

export function Field({
  id,
  label,
  helperText,
  error,
  className = "",
  ...props
}: FieldProps) {
  const inputClasses = `w-full rounded-lg border bg-white px-3 py-3 text-base text-ink placeholder:text-[#788b8b] ${
    error ? "border-coral bg-[#fff1ed]" : "border-border"
  } ${className}`;
  const describedBy = [helperText ? `${id}-help` : undefined, error ? `${id}-error` : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      {props.as === "textarea" ? (
        <textarea
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${inputClasses} min-h-28 resize-y`}
        />
      ) : (
        <input
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={inputClasses}
        />
      )}
      {helperText && <p id={`${id}-help`} className="mt-1.5 text-xs leading-5 text-muted">{helperText}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-coral-ink">{error}</p>}
    </div>
  );
}
