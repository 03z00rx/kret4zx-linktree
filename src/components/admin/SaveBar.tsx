export type SaveBarProps = {
  onCancel?: () => void;
  onSave?: () => void;
  saving?: boolean;
  saved?: boolean;
};

export function SaveBar({
  onCancel,
  onSave,
  saving = false,
  saved = false,
}: SaveBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-divider pt-3">
      {saved ? (
        <p
          role="status"
          className="mr-auto rounded-full bg-sage-wash px-3 py-1.5 text-[13px] font-semibold text-forest-deep"
        >
          ✓ บันทึกแล้ว
        </p>
      ) : null}
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="min-h-11 cursor-pointer rounded-xl border border-sand bg-white px-4 text-sm font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-60"
      >
        ยกเลิก
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="min-h-11 cursor-pointer rounded-xl bg-forest px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? "กำลังบันทึก…" : "บันทึก"}
      </button>
    </div>
  );
}
