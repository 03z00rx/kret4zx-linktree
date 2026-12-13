"use client";

import { useEffect, useRef } from "react";

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  body?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "ลบ",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) {
      return;
    }

    if (open) {
      if (!el.open) {
        el.showModal();
      }
      cancelRef.current?.focus();
    } else if (el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      aria-labelledby="confirm-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-[320px] rounded-[18px] border border-sand-light bg-card p-5 text-ink shadow-[0_12px_32px_rgb(62_74_51/.25)] backdrop:bg-forest-deep/40"
    >
      <div className="flex flex-col gap-3">
        <h2
          id="confirm-dialog-title"
          className="font-hand text-xl font-normal text-forest"
        >
          {title}
        </h2>
        {body ? <p className="text-sm text-muted">{body}</p> : null}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="min-h-11 cursor-pointer rounded-xl border border-sand bg-white px-4 text-sm font-semibold text-forest"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-11 cursor-pointer rounded-xl border border-danger-line bg-white px-4 text-sm font-semibold text-danger"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
