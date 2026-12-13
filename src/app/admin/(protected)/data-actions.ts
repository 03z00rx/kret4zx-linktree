"use server";

import { LIMITS } from "@/lib/admin-limits";
import type {
  CaptionInput,
  LinkInput,
  ProfileInput,
  SocialInput,
} from "@/lib/admin-types";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase/auth-server";
import { isSocialKind } from "@/lib/supabase/rows";

const UUID_PATTERN = /^[0-9a-f-]{36}$/i;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s.]+\.[^@\s]+$/;

function assertUuid(value: unknown): string {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw new Error("Invalid id");
  }
  return value;
}

function assertString(
  value: unknown,
  maxLength: number,
  required: boolean,
  field: string,
): string {
  if (typeof value !== "string") {
    throw new Error(`Invalid ${field}`);
  }
  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    throw new Error(`Missing ${field}`);
  }
  if (trimmed.length > maxLength) {
    throw new Error(`${field} too long`);
  }
  return trimmed;
}

function assertHttpsUrl(value: string, field: string): string {
  if (!value.startsWith("https://")) {
    throw new Error(`Invalid ${field}`);
  }
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`Invalid ${field}`);
  }
  if (parsed.protocol !== "https:" || parsed.hostname.length === 0) {
    throw new Error(`Invalid ${field}`);
  }
  return value;
}

function assertEmailUrl(value: string): string {
  if (value.length === 0) {
    return "";
  }
  if (!value.toLowerCase().startsWith("mailto:")) {
    throw new Error("Invalid email");
  }
  const address = value.slice("mailto:".length).trim();
  if (!EMAIL_PATTERN.test(address)) {
    throw new Error("Invalid email");
  }
  return `mailto:${address}`;
}

function emptyToNull(value: string): string | null {
  return value.length > 0 ? value : null;
}

export async function saveProfile(input: ProfileInput): Promise<void> {
  await requireAdmin();

  if (!input || typeof input !== "object") {
    throw new Error("Invalid profile input");
  }
  if (input.cover !== null) {
    throw new Error("Image upload not available until O10");
  }

  const brandName = assertString(
    input.brandName,
    LIMITS.brandName,
    true,
    "brandName",
  );
  const bioTh = assertString(input.bioTh, LIMITS.bioTh, true, "bioTh");
  const bioEn = assertString(input.bioEn, LIMITS.bioEn, false, "bioEn");
  const bioDeco = assertString(input.bioDeco, LIMITS.bioDeco, false, "bioDeco");

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("profile")
    .update({
      brand_name: brandName,
      bio_th: bioTh,
      bio_en: emptyToNull(bioEn),
      bio_deco: emptyToNull(bioDeco),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to save profile");
  }
}

export async function saveSocials(rows: SocialInput[]): Promise<void> {
  await requireAdmin();

  if (!Array.isArray(rows) || rows.length !== 5) {
    throw new Error("Invalid socials payload");
  }

  const seen = new Set<string>();
  const payload = rows.map((row, idx) => {
    if (!row || typeof row !== "object") {
      throw new Error("Invalid social row");
    }
    if (typeof row.kind !== "string" || !isSocialKind(row.kind)) {
      throw new Error("Invalid social kind");
    }
    if (seen.has(row.kind)) {
      throw new Error("Duplicate social kind");
    }
    seen.add(row.kind);

    if (typeof row.isVisible !== "boolean") {
      throw new Error("Invalid social visibility");
    }

    const rawUrl = assertString(row.url, LIMITS.url, false, "url");
    if (row.isVisible && rawUrl.length === 0) {
      throw new Error("Visible social requires url");
    }

    const validatedUrl =
      rawUrl.length === 0
        ? ""
        : row.kind === "email"
          ? assertEmailUrl(rawUrl)
          : assertHttpsUrl(rawUrl, "url");

    return {
      kind: row.kind,
      url: validatedUrl,
      is_visible: row.isVisible,
      position: idx + 1,
    };
  });

  if (seen.size !== 5) {
    throw new Error("Missing social kinds");
  }

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("social_links")
    .upsert(payload, { onConflict: "kind" })
    .select("id");

  if (error || !data || data.length !== 5) {
    throw new Error("Failed to save socials");
  }
}

export async function saveLink(
  link: LinkInput,
): Promise<{ id: string } | void> {
  await requireAdmin();

  if (!link || typeof link !== "object") {
    throw new Error("Invalid link input");
  }
  if (link.image !== null) {
    throw new Error("Image upload not available until O10");
  }
  if (typeof link.isVisible !== "boolean") {
    throw new Error("Invalid link visibility");
  }

  const title = assertString(link.title, LIMITS.linkTitle, true, "title");
  const url = assertHttpsUrl(
    assertString(link.url, LIMITS.url, true, "url"),
    "url",
  );
  const descTh = assertString(link.descTh, LIMITS.linkDesc, false, "descTh");
  const descEn = assertString(link.descEn, LIMITS.linkDesc, false, "descEn");

  const supabase = await createSupabaseAuthClient();

  if (link.id === null) {
    const { data: maxRows, error: maxError } = await supabase
      .from("featured_links")
      .select("position")
      .order("position", { ascending: false })
      .limit(1);

    if (maxError) {
      throw new Error("Failed to determine link position");
    }

    const maxPos =
      maxRows && maxRows.length > 0 && typeof maxRows[0].position === "number"
        ? maxRows[0].position
        : 0;

    const { data: inserted, error: insertError } = await supabase
      .from("featured_links")
      .insert({
        title,
        url,
        desc_th: emptyToNull(descTh),
        desc_en: emptyToNull(descEn),
        is_visible: link.isVisible,
        position: maxPos + 1,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      throw new Error("Failed to insert link");
    }

    return { id: String(inserted.id) };
  }

  const id = assertUuid(link.id);
  const { data, error } = await supabase
    .from("featured_links")
    .update({
      title,
      url,
      desc_th: emptyToNull(descTh),
      desc_en: emptyToNull(descEn),
      is_visible: link.isVisible,
    })
    .eq("id", id)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to update link");
  }
}

export async function deleteLink(id: string): Promise<void> {
  await requireAdmin();

  const validId = assertUuid(id);
  const supabase = await createSupabaseAuthClient();

  const { data, error } = await supabase
    .from("featured_links")
    .delete()
    .eq("id", validId)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to delete link");
  }
}

async function reorderTable(
  table: "featured_links" | "gallery_photos",
  ids: string[],
): Promise<void> {
  if (!Array.isArray(ids)) {
    throw new Error("Invalid ids");
  }

  const validIds = ids.map(assertUuid);
  const uniqueIds = new Set(validIds);
  if (uniqueIds.size !== validIds.length) {
    throw new Error("Duplicate ids");
  }

  const supabase = await createSupabaseAuthClient();
  const { data: currentRows, error: fetchError } = await supabase
    .from(table)
    .select("id");

  if (fetchError || !currentRows) {
    throw new Error(`Failed to load ${table}`);
  }

  const currentIds = new Set(currentRows.map((row) => String(row.id)));
  if (
    currentIds.size !== uniqueIds.size ||
    !validIds.every((id) => currentIds.has(id))
  ) {
    throw new Error("Mismatched ids");
  }

  for (let i = 0; i < validIds.length; i += 1) {
    const { data, error } = await supabase
      .from(table)
      .update({ position: i + 1 })
      .eq("id", validIds[i])
      .select("id");

    if (error || !data || data.length !== 1) {
      throw new Error(`Failed to reorder ${table}`);
    }
  }
}

export async function reorderLinks(ids: string[]): Promise<void> {
  await requireAdmin();
  await reorderTable("featured_links", ids);
}

export async function saveCaption(
  id: string,
  input: CaptionInput,
): Promise<void> {
  await requireAdmin();

  const validId = assertUuid(id);
  if (!input || typeof input !== "object") {
    throw new Error("Invalid caption input");
  }

  const captionTh = assertString(
    input.captionTh,
    LIMITS.caption,
    false,
    "captionTh",
  );
  const captionEn = assertString(
    input.captionEn,
    LIMITS.caption,
    false,
    "captionEn",
  );

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("gallery_photos")
    .update({
      caption_th: emptyToNull(captionTh),
      caption_en: emptyToNull(captionEn),
    })
    .eq("id", validId)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to save caption");
  }
}

export async function reorderPhotos(ids: string[]): Promise<void> {
  await requireAdmin();
  await reorderTable("gallery_photos", ids);
}

export async function uploadPhotosNotYet(files: File[]): Promise<void> {
  await requireAdmin();
  void files;
  throw new Error("Not available until O10");
}

export async function deletePhotoNotYet(id: string): Promise<void> {
  await requireAdmin();
  void id;
  throw new Error("Not available until O10");
}
