export type SaveBarProps = {
  onCancel?: () => void;
  onSave?: () => void;
  canCancel?: boolean;
  canSave?: boolean;
  saving?: boolean;
  saved?: boolean;
  error?: string | null;
};

export function SaveBar({
  onCancel,
  onSave,
  canCancel = true,
  canSave = true,
  saving = false,
  saved = false,
  error = null,
}: SaveBarProps) {
  return (
    <div className="flex flex-col gap-2 border-t border-divider pt-3">
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-end gap-2.5">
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
          disabled={saving || !canCancel}
          className="min-h-11 cursor-pointer rounded-xl border border-sand bg-white px-4 text-sm font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-50"
        >
          ยกเลิก
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !canSave}
          className="min-h-11 cursor-pointer rounded-xl bg-forest px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "กำลังบันทึก…" : "บันทึก"}
        </button>
      </div>
    </div>
  );
}
