import type { InputHTMLAttributes, Ref } from "react";

export type FieldProps = {
  id: string;
  label: string;
  name?: string;
  chip?: "TH" | "EN";
  multiline?: boolean;
  rows?: number;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  error?: string | null;
  placeholder?: string;
  type?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  inputRef?: Ref<HTMLInputElement>;
};

export function Field({
  id,
  label,
  name,
  chip,
  multiline = false,
  rows = 2,
  defaultValue,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  required,
  maxLength,
  inputRef,
}: FieldProps) {
  const inputName = name ?? id;
  const errorId = error ? `${id}-error` : undefined;
  const borderClass = error ? "border-danger-line" : "border-sand";
  const isControlled = value !== undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-semibold text-ink"
      >
        <span>{label}</span>
        {chip === "TH" ? (
          <span className="rounded-full bg-sage-wash px-2 py-0.5 text-xs font-semibold text-forest">
            TH
          </span>
        ) : chip === "EN" ? (
          <span className="rounded-full bg-honey-wash px-2 py-0.5 text-xs font-semibold text-honey-ink">
            EN
          </span>
        ) : null}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={inputName}
          rows={rows}
          value={isControlled ? value : undefined}
          defaultValue={isControlled ? undefined : defaultValue}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`w-full min-w-0 resize-y rounded-xl border ${borderClass} bg-white px-3 py-2.5 text-base text-ink placeholder:text-muted/70`}
        />
      ) : (
        <input
          ref={inputRef}
          id={id}
          name={inputName}
          type={type}
          inputMode={inputMode}
          value={isControlled ? value : undefined}
          defaultValue={isControlled ? undefined : defaultValue}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`h-12 w-full min-w-0 rounded-xl border ${borderClass} bg-white px-3.5 text-base text-ink placeholder:text-muted/70`}
        />
      )}
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
