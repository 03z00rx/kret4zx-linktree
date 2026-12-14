"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EditCard } from "@/components/admin/EditCard";
import { Field } from "@/components/admin/Field";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { SaveBar } from "@/components/admin/SaveBar";
import { LIMITS } from "@/lib/admin-limits";
import type { CaptionInput } from "@/lib/admin-types";
import { uploadMedia } from "@/lib/media-upload";
import { resizeImage } from "@/lib/resize-image";
import type { GalleryPhoto } from "@/lib/types";

type ConfirmState =
  | { kind: "delete"; id: string; order: number }
  | { kind: "discard"; nextId: string };

export type GalleryEditorProps = {
  photos: GalleryPhoto[];
  selectedId?: string;
  onAddPhotos?: (paths: string[]) => Promise<GalleryPhoto[]>;
  onSaveCaption?: (id: string, input: CaptionInput) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onReorder?: (ids: string[]) => Promise<void>;
  onDiscardUpload?: (path: string) => Promise<void>;
};

export function GalleryEditor({
  photos,
  selectedId,
  onAddPhotos,
  onSaveCaption,
  onDelete,
  onReorder,
  onDiscardUpload,
}: GalleryEditorProps) {
  const [items, setItems] = useState<GalleryPhoto[]>(() => photos.slice(0, 6));
  const [activeId, setActiveId] = useState<string | null>(() => {
    const initial = photos.slice(0, 6);
    if (initial.length === 0) {
      return null;
    }
    if (selectedId && initial.some((p) => p.id === selectedId)) {
      return selectedId;
    }
    return initial[0].id;
  });

  const [captionDraft, setCaptionDraft] = useState<{
    captionTh: string;
    captionEn: string;
  }>(() => {
    const initial = photos.slice(0, 6);
    const chosen =
      (selectedId ? initial.find((p) => p.id === selectedId) : undefined) ??
      initial[0];
    return {
      captionTh: chosen?.captionTh ?? "",
      captionEn: chosen?.captionEn ?? "",
    };
  });

  const [saving, setSaving] = useState(false);
  const [savedPill, setSavedPill] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const blobUrlsRef = useRef<Set<string>>(new Set());
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const revokeUrl = (url: string | null) => {
    if (url && blobUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      blobUrlsRef.current.delete(url);
    }
  };

  const isFull = items.length >= 6;
  const selectedIndex = activeId
    ? items.findIndex((p) => p.id === activeId)
    : -1;
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;

  const isCaptionDirty =
    selected !== null &&
    (captionDraft.captionTh !== (selected.captionTh ?? "") ||
      captionDraft.captionEn !== (selected.captionEn ?? ""));

  const selectPhoto = (photo: GalleryPhoto | null) => {
    setActiveId(photo?.id ?? null);
    setCaptionDraft({
      captionTh: photo?.captionTh ?? "",
      captionEn: photo?.captionEn ?? "",
    });
    setSaveError(null);
    setSavedPill(false);
  };

  const handleTileClick = (photo: GalleryPhoto) => {
    if (photo.id === activeId || saving || reordering) {
      return;
    }
    if (isCaptionDirty) {
      setConfirmState({ kind: "discard", nextId: photo.id });
      return;
    }
    selectPhoto(photo);
  };

  const handleCancelCaption = () => {
    if (!selected) {
      return;
    }
    setCaptionDraft({
      captionTh: selected.captionTh ?? "",
      captionEn: selected.captionEn ?? "",
    });
    setSaveError(null);
  };

  const handleSaveCaption = async () => {
    if (!selected || !isCaptionDirty || saving) {
      return;
    }

    const input: CaptionInput = {
      captionTh: captionDraft.captionTh.trim(),
      captionEn: captionDraft.captionEn.trim(),
    };

    setSaving(true);
    setSaveError(null);
    setSavedPill(false);

    try {
      if (onSaveCaption) {
        await onSaveCaption(selected.id, input);
      }

      setItems((prev) =>
        prev.map((p) =>
          p.id === selected.id
            ? {
                ...p,
                captionTh: input.captionTh || null,
                captionEn: input.captionEn || null,
              }
            : p,
        ),
      );
      setCaptionDraft({
        captionTh: input.captionTh,
        captionEn: input.captionEn,
      });

      setSavedPill(true);
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = window.setTimeout(() => {
        setSavedPill(false);
        savedTimerRef.current = null;
      }, 2500);
    } catch {
      setSaveError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (delta: -1 | 1) => {
    if (
      selectedIndex < 0 ||
      reordering ||
      saving ||
      uploading ||
      isCaptionDirty
    ) {
      return;
    }
    const toIndex = selectedIndex + delta;
    if (toIndex < 0 || toIndex >= items.length) {
      return;
    }

    const previous = items;
    const next = [...items];
    const [moved] = next.splice(selectedIndex, 1);
    next.splice(toIndex, 0, moved);

    setItems(next);
    setReordering(true);
    setListError(null);

    try {
      if (onReorder) {
        await onReorder(next.map((p) => p.id));
      }
    } catch {
      setItems(previous);
      setListError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
    } finally {
      setReordering(false);
    }
  };

  const handleConfirmDialog = async () => {
    if (!confirmState) {
      return;
    }
    const action = confirmState;
    setConfirmState(null);

    if (action.kind === "discard") {
      const target = items.find((p) => p.id === action.nextId) ?? null;
      selectPhoto(target);
      return;
    }

    const targetIndex = items.findIndex((p) => p.id === action.id);
    if (targetIndex < 0) {
      return;
    }
    const target = items[targetIndex];
    const previousItems = items;
    const nextItems = items.filter((p) => p.id !== action.id);
    const nextSelected =
      nextItems[targetIndex] ?? nextItems[targetIndex - 1] ?? null;

    setItems(nextItems);
    selectPhoto(nextSelected);
    setListError(null);

    try {
      if (onDelete) {
        await onDelete(action.id);
      }
      revokeUrl(target.imageUrl);
    } catch {
      setItems(previousItems);
      selectPhoto(target);
      setListError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (picked.length === 0) {
      return;
    }

    const free = 6 - items.length;
    if (free <= 0) {
      return;
    }

    const notice =
      picked.length > free
        ? `เพิ่มได้อีก ${free} รูป เลือกมา ${picked.length} รูป จึงใช้แค่ ${free} รูปแรก`
        : null;
    const batch = picked.slice(0, free);

    setUploading(true);
    setListError(null);
    setUploadNotice(notice);

    let resizedFiles: File[];
    try {
      resizedFiles = await Promise.all(batch.map((file) => resizeImage(file)));
    } catch {
      setListError("อ่านไฟล์รูปนี้ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG");
      setUploading(false);
      return;
    }

    const uploadedPaths: string[] = [];
    try {
      if (onAddPhotos) {
        for (const file of resizedFiles) {
          const path = await uploadMedia(file, "gallery");
          uploadedPaths.push(path);
        }

        const added = await onAddPhotos(uploadedPaths);
        setItems((prev) => [...prev, ...added]);
        if (added.length > 0) {
          selectPhoto(added[0]);
        }
      } else {
        const added: GalleryPhoto[] = resizedFiles.map((file, idx) => {
          const previewUrl = URL.createObjectURL(file);
          blobUrlsRef.current.add(previewUrl);
          return {
            id: `new-${crypto.randomUUID()}`,
            imageUrl: previewUrl,
            captionTh: null,
            captionEn: null,
            position: items.length + idx + 1,
          };
        });

        setItems((prev) => [...prev, ...added]);
        if (added.length > 0) {
          selectPhoto(added[0]);
        }
      }
    } catch {
      if (uploadedPaths.length > 0 && onDiscardUpload) {
        await Promise.all(
          uploadedPaths.map((path) => onDiscardUpload(path).catch(() => {})),
        );
      }
      setListError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
    } finally {
      setUploading(false);
    }
  };

  const canMove = !saving && !reordering && !uploading && !isCaptionDirty;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="hidden font-hand text-[26px] font-normal text-forest md:block">
        ผลงาน
      </h2>

      {listError ? (
        <p
          role="alert"
          className="rounded-xl border border-danger-line bg-white px-3.5 py-2.5 text-sm text-danger"
        >
          {listError}
        </p>
      ) : null}

      {uploadNotice ? (
        <p
          role="status"
          className="rounded-xl border border-sand-light bg-card px-3.5 py-2.5 text-sm text-ink"
        >
          {uploadNotice}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.15fr_1fr] md:items-start">
        <EditCard title="ผลงาน" footer={null}>
          <label
            htmlFor="gallery-upload"
            className={`flex min-h-[120px] flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-sage-mid bg-cream px-4 py-4 text-center ${
              isFull || uploading
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer text-forest"
            }`}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-forest"
            >
              <path d="M12 16V4" />
              <path d="M7 9l5-5 5 5" />
              <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
            </svg>
            <span className="text-[15px] font-semibold text-forest">
              {uploading
                ? "กำลังเตรียมรูป…"
                : isFull
                  ? "ครบ 6 รูปแล้ว"
                  : "เพิ่มรูป"}
            </span>
            {!isFull && !uploading ? (
              <span className="text-[13px] text-muted">
                แตะหรือคลิกเพื่อเลือกรูป · เลือกได้หลายรูป ·
                ระบบย่อขนาดให้อัตโนมัติ · รูปแนวตั้งหรือจัตุรัส
              </span>
            ) : null}
            <input
              id="gallery-upload"
              type="file"
              accept="image/*"
              multiple
              disabled={isFull || uploading}
              onChange={handleUpload}
              className="sr-only"
            />
          </label>

          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">ยังไม่มีรูป</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div>
                <h3 className="font-hand text-lg font-normal text-forest">
                  รูปผลงาน ({items.length} / 6)
                </h3>
                <p className="text-[13px] text-muted">
                  กด ↑ ↓ เพื่อสลับลำดับ · แตะรูปเพื่อใส่คำบรรยาย
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {items.map((photo, idx) => {
                  const isSelected = idx === selectedIndex;

                  return (
                    <button
                      key={photo.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`รูป ${idx + 1}`}
                      onClick={() => handleTileClick(photo)}
                      className={`relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-sage-light text-xs text-forest ${
                        isSelected
                          ? "border-[3px] border-forest"
                          : "border border-sand-light"
                      }`}
                    >
                      {photo.imageUrl ? (
                        <Image
                          src={photo.imageUrl}
                          alt={photo.captionTh?.trim() || `รูป ${idx + 1}`}
                          fill
                          unoptimized={photo.imageUrl.startsWith("blob:")}
                          sizes="(min-width: 768px) 150px, 30vw"
                          className="object-cover"
                        />
                      ) : (
                        <span>รูป {idx + 1}</span>
                      )}
                      <span
                        aria-hidden="true"
                        className="absolute left-1.5 top-1.5 flex size-[22px] items-center justify-center rounded-md bg-card/92 text-[11px] font-semibold text-forest"
                      >
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </EditCard>

        {selected ? (
          <EditCard
            title={`แก้ไข รูป ${selectedIndex + 1}`}
            header={
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="min-w-0 flex-1 font-hand text-[22px] font-normal text-forest">
                  แก้ไข รูป {selectedIndex + 1}
                </h3>
                <div className="flex items-center gap-2">
                  <MoveButtons
                    label={`รูป ${selectedIndex + 1}`}
                    canUp={canMove && selectedIndex > 0}
                    canDown={canMove && selectedIndex < items.length - 1}
                    onUp={() => handleReorder(-1)}
                    onDown={() => handleReorder(1)}
                  />
                  <button
                    type="button"
                    disabled={saving || reordering || uploading}
                    onClick={() =>
                      setConfirmState({
                        kind: "delete",
                        id: selected.id,
                        order: selectedIndex + 1,
                      })
                    }
                    className="min-h-10 cursor-pointer rounded-[10px] border border-danger-line bg-white px-3 text-sm font-semibold text-danger disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ลบรูปนี้
                  </button>
                </div>
              </div>
            }
            footer={
              <SaveBar
                onCancel={handleCancelCaption}
                onSave={handleSaveCaption}
                canCancel={isCaptionDirty}
                canSave={isCaptionDirty}
                saving={saving}
                saved={savedPill}
                error={saveError}
              />
            }
          >
            {isCaptionDirty ? (
              <p className="text-[13px] text-muted">
                บันทึกคำบรรยายที่แก้ไขก่อนสลับลำดับ
              </p>
            ) : null}

            <div className="relative mx-auto flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-[14px] bg-sage-light text-sm text-forest">
              {selected.imageUrl ? (
                <Image
                  src={selected.imageUrl}
                  alt={selected.captionTh?.trim() || `รูป ${selectedIndex + 1}`}
                  fill
                  unoptimized={selected.imageUrl.startsWith("blob:")}
                  sizes="260px"
                  className="object-cover"
                />
              ) : (
                <span>รูป {selectedIndex + 1}</span>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <Field
                id="gallery-caption-th"
                label="คำบรรยาย"
                chip="TH"
                value={captionDraft.captionTh}
                maxLength={LIMITS.caption}
                onChange={(value) =>
                  setCaptionDraft((prev) => ({ ...prev, captionTh: value }))
                }
                placeholder="คำบรรยายรูป"
              />
              <Field
                id="gallery-caption-en"
                label="คำบรรยาย"
                chip="EN"
                value={captionDraft.captionEn}
                maxLength={LIMITS.caption}
                onChange={(value) =>
                  setCaptionDraft((prev) => ({ ...prev, captionEn: value }))
                }
                placeholder="Photo caption"
              />
            </div>
          </EditCard>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmState !== null}
        title={
          confirmState?.kind === "delete"
            ? `ลบรูป ${confirmState.order}?`
            : "ทิ้งคำบรรยายที่ยังไม่บันทึก?"
        }
        body={
          confirmState?.kind === "delete" ? "ลบแล้วกู้คืนไม่ได้" : undefined
        }
        confirmLabel={
          confirmState?.kind === "delete" ? "ลบ" : "ทิ้งการแก้ไข"
        }
        onConfirm={handleConfirmDialog}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
