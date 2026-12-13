export type MoveButtonsProps = {
  label: string;
  canUp: boolean;
  canDown: boolean;
  vertical?: boolean;
  onUp?: () => void;
  onDown?: () => void;
};

export function MoveButtons({
  label,
  canUp,
  canDown,
  vertical = false,
  onUp,
  onDown,
}: MoveButtonsProps) {
  return (
    <div
      className={`flex shrink-0 items-center gap-1 ${
        vertical ? "flex-col md:flex-row" : "flex-row"
      }`}
    >
      <button
        type="button"
        aria-label={`เลื่อน ${label} ขึ้น`}
        disabled={!canUp}
        onClick={onUp}
        className="flex size-10 cursor-pointer items-center justify-center rounded-[10px] border border-sand bg-white text-base font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-40"
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={`เลื่อน ${label} ลง`}
        disabled={!canDown}
        onClick={onDown}
        className="flex size-10 cursor-pointer items-center justify-center rounded-[10px] border border-sand bg-white text-base font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-40"
      >
        ↓
      </button>
    </div>
  );
}
