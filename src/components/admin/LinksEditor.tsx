"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EditCard } from "@/components/admin/EditCard";
import { Field } from "@/components/admin/Field";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { SaveBar } from "@/components/admin/SaveBar";
import { Switch } from "@/components/admin/Switch";
import { LIMITS } from "@/lib/admin-limits";
import type { LinkInput } from "@/lib/admin-types";
import { uploadMedia } from "@/lib/media-upload";
import { resizeImage } from "@/lib/resize-image";
import type { FeaturedLink } from "@/lib/types";

type LinkFields = {
  title: string;
  url: string;
  descTh: string;
  descEn: string;
  isVisible: boolean;
};

type LinkCardState = {
  id: string;
  isNew: boolean;
  saved: LinkFields & { imageUrl: string | null };
  draft: LinkFields;
  imageFile: File | null;
  previewUrl: string | null;
  imageError: string | null;
  preparingImage: boolean;
  saving: boolean;
  savedPill: boolean;
  saveError: string | null;
};

function toCardState(link: FeaturedLink): LinkCardState {
  const fields: LinkFields = {
    title: link.title,
    url: link.url,
    descTh: link.descTh ?? "",
    descEn: link.descEn ?? "",
    isVisible: link.isVisible,
  };

  return {
    id: link.id,
    isNew: false,
    saved: { ...fields, imageUrl: link.imageUrl },
    draft: { ...fields },
    imageFile: null,
    previewUrl: null,
    imageError: null,
    preparingImage: false,
    saving: false,
    savedPill: false,
    saveError: null,
  };
}

function isCardDirty(card: LinkCardState): boolean {
  if (card.isNew) {
    return true;
  }
  return (
    card.draft.title !== card.saved.title ||
    card.draft.url !== card.saved.url ||
    card.draft.descTh !== card.saved.descTh ||
    card.draft.descEn !== card.saved.descEn ||
    card.draft.isVisible !== card.saved.isVisible ||
    card.imageFile !== null
  );
}

function validateCard(draft: LinkFields): {
  titleError: string | null;
  urlError: string | null;
} {
  const titleError = draft.title.trim().length === 0 ? "ใส่ชื่อลิงก์" : null;
  const trimmedUrl = draft.url.trim();
  const urlError =
    trimmedUrl.startsWith("https://") && trimmedUrl.length > "https://".length
      ? null
      : "ลิงก์ต้องขึ้นต้นด้วย https://";

  return { titleError, urlError };
}

export type LinksEditorProps = {
  links: FeaturedLink[];
  onSave?: (link: LinkInput) => Promise<{ id: string } | void>;
  onDelete?: (id: string) => Promise<void>;
  onReorder?: (ids: string[]) => Promise<void>;
  onDiscardUpload?: (path: string) => Promise<void>;
};

export function LinksEditor({
  links,
  onSave,
  onDelete,
  onReorder,
  onDiscardUpload,
}: LinksEditorProps) {
  const [cards, setCards] = useState<LinkCardState[]>(() =>
    links.map(toCardState),
  );
  const [listError, setListError] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);

  const titleInputRefs = useRef<Map<string, HTMLInputElement | null>>(
    new Map(),
  );
  const blobUrlsRef = useRef<Set<string>>(new Set());
  const savedTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const urls = blobUrlsRef.current;
    const timers = savedTimersRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  useEffect(() => {
    if (!focusId) {
      return;
    }
    const el = titleInputRefs.current.get(focusId);
    if (el) {
      el.focus();
    }
  }, [focusId]);

  const revokeUrl = (url: string | null) => {
    if (url && blobUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      blobUrlsRef.current.delete(url);
    }
  };

  const updateCard = (
    id: string,
    updater: (card: LinkCardState) => LinkCardState,
  ) => {
    setCards((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  };

  const hasUnsavedNew = cards.some((c) => c.isNew);
  const hasAnyDirtyCard = cards.some((c) => !c.isNew && isCardDirty(c));
  const savedCount = cards.filter((c) => !c.isNew).length;

  const handleAdd = () => {
    if (hasUnsavedNew || reordering) {
      return;
    }
    const id = `new-${crypto.randomUUID()}`;
    const emptyFields: LinkFields = {
      title: "",
      url: "",
      descTh: "",
      descEn: "",
      isVisible: true,
    };
    const nextCard: LinkCardState = {
      id,
      isNew: true,
      saved: { ...emptyFields, imageUrl: null },
      draft: { ...emptyFields },
      imageFile: null,
      previewUrl: null,
      imageError: null,
      preparingImage: false,
      saving: false,
      savedPill: false,
      saveError: null,
    };
    setCards((prev) => [...prev, nextCard]);
    setFocusId(id);
    setListError(null);
  };

  const handleImagePick = async (
    id: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    updateCard(id, (c) => ({
      ...c,
      preparingImage: true,
      imageError: null,
      saveError: null,
    }));

    try {
      const resized = await resizeImage(file);
      const nextUrl = URL.createObjectURL(resized);
      blobUrlsRef.current.add(nextUrl);

      setCards((prev) =>
        prev.map((c) => {
          if (c.id !== id) {
            return c;
          }
          revokeUrl(c.previewUrl);
          return {
            ...c,
            imageFile: resized,
            previewUrl: nextUrl,
            imageError: null,
            preparingImage: false,
          };
        }),
      );
    } catch {
      updateCard(id, (c) => ({
        ...c,
        preparingImage: false,
        imageError: "อ่านไฟล์รูปนี้ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG",
      }));
    }
  };

  const handleCancel = (id: string) => {
    const target = cards.find((c) => c.id === id);
    if (!target) {
      return;
    }
    revokeUrl(target.previewUrl);
    if (target.isNew) {
      setCards((prev) => prev.filter((c) => c.id !== id));
      return;
    }
    updateCard(id, (c) => ({
      ...c,
      draft: {
        title: c.saved.title,
        url: c.saved.url,
        descTh: c.saved.descTh,
        descEn: c.saved.descEn,
        isVisible: c.saved.isVisible,
      },
      imageFile: null,
      previewUrl: null,
      imageError: null,
      saveError: null,
    }));
  };

  const handleSave = async (id: string) => {
    const target = cards.find((c) => c.id === id);
    if (!target || target.saving || target.preparingImage) {
      return;
    }

    const { titleError, urlError } = validateCard(target.draft);
    if (titleError || urlError || !isCardDirty(target)) {
      return;
    }

    updateCard(id, (c) => ({
      ...c,
      saving: true,
      saveError: null,
      savedPill: false,
    }));

    let uploadedPath: string | null = null;
    try {
      if (onSave && target.imageFile) {
        uploadedPath = await uploadMedia(target.imageFile, "links");
      }

      const input: LinkInput = {
        id: target.isNew ? null : target.id,
        title: target.draft.title.trim(),
        url: target.draft.url.trim(),
        descTh: target.draft.descTh.trim(),
        descEn: target.draft.descEn.trim(),
        isVisible: target.draft.isVisible,
        imagePath: uploadedPath,
      };

      const result = onSave ? await onSave(input) : undefined;
      const finalId =
        target.isNew && result && typeof result.id === "string"
          ? result.id
          : target.id;

      const normalized: LinkFields = {
        title: input.title,
        url: input.url,
        descTh: input.descTh,
        descEn: input.descEn,
        isVisible: input.isVisible,
      };

      setCards((prev) =>
        prev.map((c) => {
          if (c.id !== id) {
            return c;
          }
          const nextImageUrl = c.previewUrl ?? c.saved.imageUrl;
          if (c.previewUrl && c.saved.imageUrl !== c.previewUrl) {
            revokeUrl(c.saved.imageUrl);
          }
          return {
            ...c,
            id: finalId,
            isNew: false,
            saved: { ...normalized, imageUrl: nextImageUrl },
            draft: { ...normalized },
            imageFile: null,
            previewUrl: null,
            imageError: null,
            saving: false,
            savedPill: true,
            saveError: null,
          };
        }),
      );

      const prevTimer = savedTimersRef.current.get(finalId);
      if (prevTimer !== undefined) {
        window.clearTimeout(prevTimer);
      }
      const timerId = window.setTimeout(() => {
        updateCard(finalId, (c) => ({ ...c, savedPill: false }));
        savedTimersRef.current.delete(finalId);
      }, 2500);
      savedTimersRef.current.set(finalId, timerId);
    } catch {
      if (uploadedPath && onDiscardUpload) {
        await onDiscardUpload(uploadedPath).catch(() => {});
      }
      updateCard(id, (c) => ({
        ...c,
        saving: false,
        saveError: "บันทึกไม่สำเร็จ ลองอีกครั้ง",
      }));
    }
  };

  const handleReorder = async (fromIndex: number, delta: -1 | 1) => {
    if (reordering) {
      return;
    }
    const toIndex = fromIndex + delta;
    if (toIndex < 0 || toIndex >= savedCount) {
      return;
    }

    const previous = cards;
    const next = [...cards];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);

    setCards(next);
    setReordering(true);
    setListError(null);

    try {
      if (onReorder) {
        const savedIds = next.filter((c) => !c.isNew).map((c) => c.id);
        await onReorder(savedIds);
      }
    } catch {
      setCards(previous);
      setListError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
    } finally {
      setReordering(false);
    }
  };

  const handleDeleteClick = (card: LinkCardState) => {
    if (card.saving || reordering) {
      return;
    }
    if (card.isNew) {
      const hasContent =
        card.draft.title.trim().length > 0 ||
        card.draft.url.trim().length > 0 ||
        card.draft.descTh.trim().length > 0 ||
        card.draft.descEn.trim().length > 0 ||
        card.imageFile !== null;

      if (!hasContent) {
        revokeUrl(card.previewUrl);
        setCards((prev) => prev.filter((c) => c.id !== card.id));
        return;
      }
    }
    setDeleteTargetId(card.id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) {
      return;
    }
    const target = cards.find((c) => c.id === deleteTargetId);
    setDeleteTargetId(null);
    if (!target) {
      return;
    }

    if (target.isNew) {
      revokeUrl(target.previewUrl);
      setCards((prev) => prev.filter((c) => c.id !== target.id));
      return;
    }

    const previous = cards;
    setCards((prev) => prev.filter((c) => c.id !== target.id));
    setListError(null);

    try {
      if (onDelete) {
        await onDelete(target.id);
      }
      revokeUrl(target.previewUrl);
      revokeUrl(target.saved.imageUrl);
    } catch {
      setCards(previous);
      setListError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
    }
  };

  const deleteTarget = deleteTargetId
    ? cards.find((c) => c.id === deleteTargetId) ?? null
    : null;
  const deleteTargetName = deleteTarget
    ? deleteTarget.draft.title.trim() || "ลิงก์ใหม่"
    : "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-hand text-[26px] font-normal text-forest">
          ลิงก์แนะนำ
        </h2>
        <button
          type="button"
          onClick={handleAdd}
          disabled={hasUnsavedNew || reordering}
          className="min-h-11 cursor-pointer rounded-xl border-[1.5px] border-dashed border-sage-mid bg-transparent px-4 text-sm font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-50"
        >
          + เพิ่มลิงก์
        </button>
      </div>

      {listError ? (
        <p
          role="alert"
          className="rounded-xl border border-danger-line bg-white px-3.5 py-2.5 text-sm text-danger"
        >
          {listError}
        </p>
      ) : null}

      {hasAnyDirtyCard ? (
        <p className="text-[13px] text-muted">
          บันทึกการ์ดที่แก้ไขก่อนสลับลำดับ
        </p>
      ) : null}

      <p className="text-[13px] text-muted">
        รูปในการ์ด: แตะที่รูปเพื่อเปลี่ยน (ไม่ต้องลบการ์ด) ·
        ใช้รูปสี่เหลี่ยมจัตุรัส เช่นโลโก้หรือรูปโปรไฟล์
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card, idx) => {
          const displayName = card.draft.title.trim() || "ลิงก์ใหม่";
          const dirty = isCardDirty(card);
          const { titleError, urlError } = validateCard(card.draft);
          const hasError = Boolean(titleError || urlError);
          const displayedImage = card.previewUrl ?? card.saved.imageUrl;
          const canMove = !card.isNew && !dirty && !card.saving && !reordering;

          return (
            <EditCard
              key={card.id}
              title={displayName}
              header={
                <div className="flex items-center gap-2.5">
                  <MoveButtons
                    label={displayName}
                    canUp={canMove && idx > 0}
                    canDown={canMove && idx < savedCount - 1}
                    onUp={() => handleReorder(idx, -1)}
                    onDown={() => handleReorder(idx, 1)}
                  />
                  <label
                    htmlFor={`link-image-${card.id}`}
                    className={`relative flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-dashed border-sage-mid bg-sage-light text-[11px] font-semibold text-forest ${
                      card.saving || card.preparingImage
                        ? "cursor-not-allowed opacity-60"
                        : "cursor-pointer"
                    }`}
                  >
                    {displayedImage ? (
                      <Image
                        src={displayedImage}
                        alt=""
                        fill
                        unoptimized={displayedImage.startsWith("blob:")}
                        sizes="52px"
                        className="object-cover"
                      />
                    ) : (
                      <span>{card.preparingImage ? "…" : "+ รูป"}</span>
                    )}
                    <span className="sr-only">
                      {displayedImage
                        ? `เปลี่ยนรูปของ ${displayName}`
                        : `เพิ่มรูปของ ${displayName}`}
                    </span>
                    <input
                      id={`link-image-${card.id}`}
                      type="file"
                      accept="image/*"
                      disabled={card.saving || card.preparingImage}
                      onChange={(e) => handleImagePick(card.id, e)}
                      className="sr-only"
                    />
                  </label>
                  <h3 className="min-w-0 flex-1 truncate font-hand text-[21px] font-normal text-ink">
                    {displayName}
                  </h3>
                  <button
                    type="button"
                    aria-label={`ลบ ${displayName}`}
                    disabled={card.saving || reordering}
                    onClick={() => handleDeleteClick(card)}
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-danger-line bg-white text-danger disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg
                      aria-hidden="true"
                      focusable="false"
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M6 6l1 14h10l1-14" />
                    </svg>
                  </button>
                </div>
              }
              footer={
                <SaveBar
                  onCancel={() => handleCancel(card.id)}
                  onSave={() => handleSave(card.id)}
                  canCancel={dirty}
                  canSave={dirty && !hasError && !card.preparingImage}
                  saving={card.saving}
                  saved={card.savedPill}
                  error={card.saveError}
                />
              }
            >
              <div className="flex flex-col gap-3">
                {card.imageError ? (
                  <p role="alert" className="text-xs text-danger">
                    {card.imageError}
                  </p>
                ) : null}
                <Field
                  id={`link-title-${card.id}`}
                  label="ชื่อลิงก์"
                  value={card.draft.title}
                  maxLength={LIMITS.linkTitle}
                  onChange={(value) =>
                    updateCard(card.id, (c) => ({
                      ...c,
                      draft: { ...c.draft, title: value },
                    }))
                  }
                  error={titleError}
                  placeholder="เช่น Gank"
                  inputRef={(el) => {
                    if (el) {
                      titleInputRefs.current.set(card.id, el);
                    } else {
                      titleInputRefs.current.delete(card.id);
                    }
                  }}
                />
                <Field
                  id={`link-url-${card.id}`}
                  label="URL"
                  type="url"
                  inputMode="url"
                  value={card.draft.url}
                  maxLength={LIMITS.url}
                  onChange={(value) =>
                    updateCard(card.id, (c) => ({
                      ...c,
                      draft: { ...c.draft, url: value },
                    }))
                  }
                  error={urlError}
                  placeholder="https://"
                />
                <Field
                  id={`link-desc-th-${card.id}`}
                  label="คำอธิบายสั้นๆ"
                  chip="TH"
                  value={card.draft.descTh}
                  maxLength={LIMITS.linkDesc}
                  onChange={(value) =>
                    updateCard(card.id, (c) => ({
                      ...c,
                      draft: { ...c.draft, descTh: value },
                    }))
                  }
                  placeholder="คำอธิบายสั้นๆ (TH)"
                />
                <Field
                  id={`link-desc-en-${card.id}`}
                  label="คำอธิบายสั้นๆ"
                  chip="EN"
                  value={card.draft.descEn}
                  maxLength={LIMITS.linkDesc}
                  onChange={(value) =>
                    updateCard(card.id, (c) => ({
                      ...c,
                      draft: { ...c.draft, descEn: value },
                    }))
                  }
                  placeholder="Short description (EN)"
                />
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-semibold text-ink">
                    แสดงบนหน้าเว็บ
                  </span>
                  <Switch
                    id={`link-visible-${card.id}`}
                    label={displayName}
                    checked={card.draft.isVisible}
                    onChange={(checked) => {
                      if (card.saving) {
                        return;
                      }
                      updateCard(card.id, (c) => ({
                        ...c,
                        draft: { ...c.draft, isVisible: checked },
                      }));
                    }}
                  />
                </div>
              </div>
            </EditCard>
          );
        })}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`ลบลิงก์ ${deleteTargetName}?`}
        body="ลบแล้วกู้คืนไม่ได้"
        confirmLabel="ลบ"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
