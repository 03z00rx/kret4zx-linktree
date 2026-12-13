export type FieldProps = {
  id: string;
  label: string;
  name?: string;
  chip?: "TH" | "EN";
  multiline?: boolean;
  rows?: number;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
};

export function Field({
  id,
  label,
  name,
  chip,
  multiline = false,
  rows = 2,
  defaultValue,
  placeholder,
  type = "text",
  autoComplete,
  required,
}: FieldProps) {
  const inputName = name ?? id;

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
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          className="w-full min-w-0 resize-y rounded-xl border border-sand bg-white px-3 py-2.5 text-base text-ink placeholder:text-muted/70"
        />
      ) : (
        <input
          id={id}
          name={inputName}
          type={type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className="h-12 w-full min-w-0 rounded-xl border border-sand bg-white px-3.5 text-base text-ink placeholder:text-muted/70"
        />
      )}
    </div>
  );
}
