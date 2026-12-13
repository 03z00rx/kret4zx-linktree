export type SwitchProps = {
  id?: string;
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
};

export function Switch({ id, label, checked, onChange }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`แสดง ${label}`}
      onClick={onChange ? () => onChange(!checked) : undefined}
      className={`relative h-[30px] w-[50px] shrink-0 cursor-pointer rounded-full transition-colors ${
        checked ? "bg-olive" : "bg-toggle-off"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-[3px] size-6 rounded-full bg-white transition-[left] ${
          checked ? "left-[23px]" : "left-[3px]"
        }`}
      />
    </button>
  );
}
