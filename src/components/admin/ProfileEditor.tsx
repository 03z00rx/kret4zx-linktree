"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EditCard } from "@/components/admin/EditCard";
import { Field } from "@/components/admin/Field";
import { SaveBar } from "@/components/admin/SaveBar";
import { LIMITS } from "@/lib/admin-limits";
import type { ProfileInput } from "@/lib/admin-types";
import { uploadMedia } from "@/lib/media-upload";
import { resizeImage } from "@/lib/resize-image";
import type { Profile } from "@/lib/types";

type ProfileFields = {
  brandName: string;
  bioTh: string;
  bioEn: string;
  bioDeco: string;
};

type SavedProfile = ProfileFields & {
  coverUrl: string | null;
};

export type ProfileEditorProps = {
  profile: Profile;
  onSave?: (input: ProfileInput) => Promise<void>;
  onDiscardUpload?: (path: string) => Promise<void>;
};

export function ProfileEditor({
  profile,
  onSave,
  onDiscardUpload,
}: ProfileEditorProps) {
  const [saved, setSaved] = useState<SavedProfile>(() => ({
    brandName: profile.brandName,
    bioTh: profile.bioTh,
    bioEn: profile.bioEn ?? "",
    bioDeco: profile.bioDeco ?? "",
    coverUrl: profile.coverUrl,
  }));

  const [draft, setDraft] = useState<ProfileFields>(() => ({
    brandName: profile.brandName,
    bioTh: profile.bioTh,
    bioEn: profile.bioEn ?? "",
    bioDeco: profile.bioDeco ?? "",
  }));

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [preparingCover, setPreparingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedPill, setSavedPill] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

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

  const brandNameError =
    draft.brandName.trim().length === 0 ? "ใส่ชื่อแบรนด์" : null;
  const bioThError =
    draft.bioTh.trim().length === 0 ? "ใส่คำแนะนำตัวภาษาไทย" : null;
  const hasError = Boolean(brandNameError || bioThError);

  const isDirty =
    draft.brandName !== saved.brandName ||
    draft.bioTh !== saved.bioTh ||
    draft.bioEn !== saved.bioEn ||
    draft.bioDeco !== saved.bioDeco ||
    coverFile !== null;

  const displayedCover = previewUrl ?? saved.coverUrl;

  const handleCoverPick = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    setPreparingCover(true);
    setCoverError(null);
    setSaveError(null);

    try {
      const resized = await resizeImage(file);
      const nextUrl = URL.createObjectURL(resized);
      blobUrlsRef.current.add(nextUrl);
      revokeUrl(previewUrl);
      setCoverFile(resized);
      setPreviewUrl(nextUrl);
    } catch {
      setCoverError("อ่านไฟล์รูปนี้ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG");
    } finally {
      setPreparingCover(false);
    }
  };

  const handleCancel = () => {
    revokeUrl(previewUrl);
    setPreviewUrl(null);
    setCoverFile(null);
    setCoverError(null);
    setSaveError(null);
    setDraft({
      brandName: saved.brandName,
      bioTh: saved.bioTh,
      bioEn: saved.bioEn,
      bioDeco: saved.bioDeco,
    });
  };

  const handleSave = async () => {
    if (!isDirty || hasError || saving || preparingCover) {
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSavedPill(false);

    let uploadedPath: string | null = null;
    try {
      if (onSave && coverFile) {
        uploadedPath = await uploadMedia(coverFile, "cover");
      }

      const input: ProfileInput = {
        brandName: draft.brandName.trim(),
        bioTh: draft.bioTh.trim(),
        bioEn: draft.bioEn.trim(),
        bioDeco: draft.bioDeco.trim(),
        coverPath: uploadedPath,
      };

      if (onSave) {
        await onSave(input);
      }

      const nextCoverUrl = previewUrl ?? saved.coverUrl;
      if (previewUrl && saved.coverUrl !== previewUrl) {
        revokeUrl(saved.coverUrl);
      }

      const nextFields: ProfileFields = {
        brandName: input.brandName,
        bioTh: input.bioTh,
        bioEn: input.bioEn,
        bioDeco: input.bioDeco,
      };

      setSaved({ ...nextFields, coverUrl: nextCoverUrl });
      setDraft(nextFields);
      setCoverFile(null);
      setPreviewUrl(null);
      setCoverError(null);

      setSavedPill(true);
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = window.setTimeout(() => {
        setSavedPill(false);
        savedTimerRef.current = null;
      }, 2500);
    } catch {
      if (uploadedPath && onDiscardUpload) {
        await onDiscardUpload(uploadedPath).catch(() => {});
      }
      setSaveError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="hidden font-hand text-[26px] font-normal text-forest md:block">
        โปรไฟล์
      </h2>

      <EditCard
        title="โปรไฟล์"
        footer={
          <SaveBar
            onCancel={handleCancel}
            onSave={handleSave}
            canCancel={isDirty}
            canSave={isDirty && !hasError && !preparingCover}
            saving={saving}
            saved={savedPill}
            error={saveError}
          />
        }
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(220px,260px)_1fr]">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-[15px] font-semibold text-ink">รูปปก</h3>
            <div className="relative aspect-[390/462] w-full overflow-hidden rounded-xl bg-sage-light">
              {displayedCover ? (
                <Image
                  src={displayedCover}
                  alt="รูปปกปัจจุบัน"
                  fill
                  unoptimized={displayedCover.startsWith("blob:")}
                  sizes="(min-width: 768px) 260px, 100vw"
                  className="object-cover"
                  style={{
                    objectPosition: `${profile.coverFocusX}% ${profile.coverFocusY}%`,
                  }}
                />
              ) : null}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[58%] bottom-0 border-t-[1.5px] border-dashed border-card bg-[linear-gradient(to_bottom,rgb(246_242_231/0.15),rgb(246_242_231/0.75))]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-[calc(58%+6px)] rounded-full bg-forest-deep/78 px-2 py-0.5 text-[11px] text-card"
              >
                ช่วงจาง · ชื่อ+ไอคอนอยู่ตรงนี้
              </span>
            </div>

            <label
              htmlFor="profile-cover"
              className={`flex min-h-11 w-full items-center justify-center rounded-xl border border-sand bg-white px-4 text-sm font-semibold text-forest ${
                saving || preparingCover
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              }`}
            >
              {preparingCover ? "กำลังเตรียมรูป…" : "เปลี่ยนรูป"}
              <input
                id="profile-cover"
                type="file"
                accept="image/*"
                disabled={saving || preparingCover}
                onChange={handleCoverPick}
                className="sr-only"
              />
            </label>
            <p className="text-[13px] text-muted">
              ใช้รูปแนวตั้งดีที่สุด ให้หน้าอยู่ช่วงบนของรูป
            </p>
            {coverError ? (
              <p role="alert" className="text-xs text-danger">
                {coverError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            <Field
              id="brand-name"
              label="ชื่อแบรนด์"
              value={draft.brandName}
              maxLength={LIMITS.brandName}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, brandName: value }))
              }
              error={brandNameError}
            />
            <Field
              id="bio-th"
              label="แนะนำตัว"
              chip="TH"
              multiline
              value={draft.bioTh}
              maxLength={LIMITS.bioTh}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, bioTh: value }))
              }
              error={bioThError}
            />
            <Field
              id="bio-en"
              label="แนะนำตัว"
              chip="EN"
              multiline
              value={draft.bioEn}
              maxLength={LIMITS.bioEn}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, bioEn: value }))
              }
            />
            <Field
              id="bio-deco"
              label="บรรทัดตกแต่ง (ใช้ทั้งสองภาษา)"
              value={draft.bioDeco}
              maxLength={LIMITS.bioDeco}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, bioDeco: value }))
              }
            />
          </div>
        </div>
      </EditCard>
    </div>
  );
}
