"use client";

import { useEffect, useRef, useState } from "react";
import { EditCard } from "@/components/admin/EditCard";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { SaveBar } from "@/components/admin/SaveBar";
import { Switch } from "@/components/admin/Switch";
import { LIMITS } from "@/lib/admin-limits";
import type { SocialInput } from "@/lib/admin-types";
import type { SocialKind, SocialLink } from "@/lib/types";

const ALL_KINDS: readonly SocialKind[] = [
  "email",
  "instagram",
  "facebook",
  "tiktok",
  "x",
];

const SOCIAL_META: Record<
  SocialKind,
  {
    name: string;
    placeholder: string;
    type: "email" | "url";
    inputMode: "email" | "url";
  }
> = {
  email: {
    name: "อีเมล",
    placeholder: "name@email.com",
    type: "email",
    inputMode: "email",
  },
  instagram: {
    name: "Instagram",
    placeholder: "https://instagram.com/…",
    type: "url",
    inputMode: "url",
  },
  facebook: {
    name: "Facebook",
    placeholder: "https://facebook.com/…",
    type: "url",
    inputMode: "url",
  },
  tiktok: {
    name: "TikTok",
    placeholder: "https://tiktok.com/@…",
    type: "url",
    inputMode: "url",
  },
  x: {
    name: "X",
    placeholder: "https://x.com/…",
    type: "url",
    inputMode: "url",
  },
};

type SocialRowDraft = {
  id: string;
  kind: SocialKind;
  url: string;
  isVisible: boolean;
};

const EMAIL_PATTERN = /^[^@\s]+@[^@\s.]+\.[^@\s]+$/;

function stripMailto(url: string): string {
  return url.replace(/^mailto:/i, "");
}

function buildInitialRows(socials: SocialLink[]): SocialRowDraft[] {
  const existingKinds = new Set(socials.map((s) => s.kind));
  const present: SocialRowDraft[] = socials.map((s) => ({
    id: s.id,
    kind: s.kind,
    url: s.kind === "email" ? stripMailto(s.url) : s.url,
    isVisible: s.isVisible,
  }));

  const missing: SocialRowDraft[] = ALL_KINDS.filter(
    (kind) => !existingKinds.has(kind),
  ).map((kind) => ({
    id: `social-${kind}`,
    kind,
    url: "",
    isVisible: false,
  }));

  return [...present, ...missing];
}

function validateRow(row: SocialRowDraft): string | null {
  const trimmed = row.url.trim();
  if (row.isVisible && trimmed.length === 0) {
    return "ใส่ลิงก์ก่อนเปิดแสดง";
  }
  if (trimmed.length === 0) {
    return null;
  }
  if (row.kind === "email") {
    return EMAIL_PATTERN.test(trimmed) ? null : "อีเมลไม่ถูกต้อง";
  }
  return trimmed.startsWith("https://") && trimmed.length > "https://".length
    ? null
    : "ลิงก์ต้องขึ้นต้นด้วย https://";
}

function rowsEqual(a: SocialRowDraft[], b: SocialRowDraft[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  return a.every(
    (row, idx) =>
      row.kind === b[idx].kind &&
      row.url === b[idx].url &&
      row.isVisible === b[idx].isVisible,
  );
}

export type SocialEditorProps = {
  socials: SocialLink[];
  onSave?: (rows: SocialInput[]) => Promise<void>;
};

export function SocialEditor({ socials, onSave }: SocialEditorProps) {
  const [savedRows, setSavedRows] = useState<SocialRowDraft[]>(() =>
    buildInitialRows(socials),
  );
  const [draftRows, setDraftRows] = useState<SocialRowDraft[]>(() =>
    buildInitialRows(socials),
  );
  const [saving, setSaving] = useState(false);
  const [savedPill, setSavedPill] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const rowErrors = draftRows.map(validateRow);
  const hasError = rowErrors.some((err) => err !== null);
  const isDirty = !rowsEqual(draftRows, savedRows);

  const moveRow = (fromIndex: number, delta: -1 | 1) => {
    if (saving) {
      return;
    }
    const toIndex = fromIndex + delta;
    if (toIndex < 0 || toIndex >= draftRows.length) {
      return;
    }
    setDraftRows((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleCancel = () => {
    setDraftRows(savedRows.map((row) => ({ ...row })));
    setSaveError(null);
  };

  const handleSave = async () => {
    if (!isDirty || hasError || saving) {
      return;
    }

    const payload: SocialInput[] = draftRows.map((row, idx) => {
      const trimmed = row.url.trim();
      const storedUrl =
        row.kind === "email" && trimmed.length > 0
          ? `mailto:${trimmed}`
          : trimmed;

      return {
        kind: row.kind,
        url: storedUrl,
        isVisible: row.isVisible,
        position: idx + 1,
      };
    });

    setSaving(true);
    setSaveError(null);
    setSavedPill(false);

    try {
      if (onSave) {
        await onSave(payload);
      }

      const normalized: SocialRowDraft[] = draftRows.map((row) => ({
        ...row,
        url: row.url.trim(),
      }));
      setSavedRows(normalized);
      setDraftRows(normalized);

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

  return (
    <div className="flex flex-col gap-4">
      <h2 className="hidden font-hand text-[26px] font-normal text-forest md:block">
        ไอคอนโซเชียล
      </h2>

      <EditCard
        title="ไอคอนโซเชียล"
        footer={
          <SaveBar
            onCancel={handleCancel}
            onSave={handleSave}
            canCancel={isDirty}
            canSave={isDirty && !hasError}
            saving={saving}
            saved={savedPill}
            error={saveError}
          />
        }
      >
        <div className="divide-y divide-divider">
          {draftRows.map((item, idx) => {
            const meta = SOCIAL_META[item.kind];
            const inputId = `social-${item.kind}`;
            const error = rowErrors[idx];
            const errorId = error ? `${inputId}-error` : undefined;

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-2.5 py-3 first:pt-0 md:flex-nowrap md:gap-3.5"
              >
                <MoveButtons
                  label={meta.name}
                  canUp={!saving && idx > 0}
                  canDown={!saving && idx < draftRows.length - 1}
                  vertical
                  onUp={() => moveRow(idx, -1)}
                  onDown={() => moveRow(idx, 1)}
                />

                <div className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:gap-3.5">
                  <label
                    htmlFor={inputId}
                    className="text-sm font-semibold text-ink md:w-24 md:shrink-0"
                  >
                    {meta.name}
                  </label>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <input
                      id={inputId}
                      name={inputId}
                      type={meta.type}
                      inputMode={meta.inputMode}
                      maxLength={LIMITS.url}
                      value={item.url}
                      onChange={(e) => {
                        const value = e.target.value;
                        setDraftRows((prev) =>
                          prev.map((r) =>
                            r.id === item.id ? { ...r, url: value } : r,
                          ),
                        );
                      }}
                      placeholder={meta.placeholder}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={errorId}
                      className={`h-11 w-full min-w-0 rounded-[10px] border ${
                        error ? "border-danger-line" : "border-sand"
                      } bg-white px-3 text-base text-ink placeholder:text-muted/70`}
                    />
                    {error ? (
                      <p
                        id={errorId}
                        role="alert"
                        className="text-xs text-danger"
                      >
                        {error}
                      </p>
                    ) : null}
                  </div>
                </div>

                <Switch
                  id={`social-visible-${item.kind}`}
                  label={meta.name}
                  checked={item.isVisible}
                  onChange={(checked) => {
                    if (saving) {
                      return;
                    }
                    setDraftRows((prev) =>
                      prev.map((r) =>
                        r.id === item.id ? { ...r, isVisible: checked } : r,
                      ),
                    );
                  }}
                />
              </div>
            );
          })}
        </div>

        <p className="text-[13px] text-muted">
          กด ↑ ↓ เพื่อสลับลำดับ · ปิดสวิตช์เพื่อซ่อนชั่วคราว
        </p>
      </EditCard>
    </div>
  );
}
