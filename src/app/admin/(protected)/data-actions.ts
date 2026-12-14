"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { updateTag } from "next/cache";
import { LIMITS } from "@/lib/admin-limits";
import type {
  CaptionInput,
  LinkInput,
  ProfileInput,
  SocialInput,
} from "@/lib/admin-types";
import { requireAdmin } from "@/lib/auth";
import type { MediaFolder } from "@/lib/media-upload";
import { createSupabaseAuthClient } from "@/lib/supabase/auth-server";
import {
  isSocialKind,
  mapGalleryPhotoRows,
  type GalleryPhotoRow,
} from "@/lib/supabase/rows";
import type { GalleryPhoto } from "@/lib/types";

const UUID_PATTERN = /^[0-9a-f-]{36}$/i;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s.]+\.[^@\s]+$/;
const ANY_MEDIA_PATH_PATTERN = /^(cover|links|gallery)\/[0-9a-f-]{36}\.jpg$/i;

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

function getPublicMediaPrefix(): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  if (!base) {
    throw new Error("Missing storage configuration");
  }
  return `${base}/storage/v1/object/public/media/`;
}

function publicUrlFor(path: string): string {
  return `${getPublicMediaPrefix()}${path}`;
}

function assertMediaPath(value: unknown, folder: MediaFolder): string {
  if (typeof value !== "string") {
    throw new Error("Invalid media path");
  }
  const pattern = new RegExp(`^${folder}/[0-9a-f-]{36}\\.jpg$`, "i");
  if (!pattern.test(value)) {
    throw new Error("Invalid media path");
  }
  return value;
}

function assertAnyMediaPath(value: unknown): string {
  if (typeof value !== "string" || !ANY_MEDIA_PATH_PATTERN.test(value)) {
    throw new Error("Invalid media path");
  }
  return value;
}

function pathFromPublicUrl(url: string | null): string | null {
  if (!url) {
    return null;
  }
  const prefix = getPublicMediaPrefix();
  if (!url.startsWith(prefix)) {
    return null;
  }
  const path = url.slice(prefix.length);
  return path.length > 0 ? path : null;
}

async function removeFiles(
  supabase: SupabaseClient,
  paths: string[],
): Promise<void> {
  const unique = Array.from(new Set(paths.filter((p) => p.length > 0)));
  if (unique.length === 0) {
    return;
  }
  const { error } = await supabase.storage.from("media").remove(unique);
  if (error) {
    console.error("Failed to remove media files");
  }
}

function refreshPublicPage(): void {
  updateTag("profile");
}

export async function saveProfile(input: ProfileInput): Promise<void> {
  await requireAdmin();

  if (!input || typeof input !== "object") {
    throw new Error("Invalid profile input");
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
  const coverPath =
    input.coverPath !== null ? assertMediaPath(input.coverPath, "cover") : null;

  const supabase = await createSupabaseAuthClient();

  let oldCoverPath: string | null = null;
  if (coverPath !== null) {
    const { data: existing, error: readError } = await supabase
      .from("profile")
      .select("cover_url")
      .eq("id", 1)
      .single();
    if (readError || !existing) {
      throw new Error("Failed to load profile");
    }
    oldCoverPath = pathFromPublicUrl(
      typeof existing.cover_url === "string" ? existing.cover_url : null,
    );
  }

  const updatePayload: Record<string, string | null> = {
    brand_name: brandName,
    bio_th: bioTh,
    bio_en: emptyToNull(bioEn),
    bio_deco: emptyToNull(bioDeco),
    updated_at: new Date().toISOString(),
  };

  if (coverPath !== null) {
    updatePayload.cover_url = publicUrlFor(coverPath);
  }

  const { data, error } = await supabase
    .from("profile")
    .update(updatePayload)
    .eq("id", 1)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to save profile");
  }

  refreshPublicPage();

  if (coverPath !== null && oldCoverPath && oldCoverPath !== coverPath) {
    await removeFiles(supabase, [oldCoverPath]);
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

  refreshPublicPage();
}

export async function saveLink(
  link: LinkInput,
): Promise<{ id: string } | void> {
  await requireAdmin();

  if (!link || typeof link !== "object") {
    throw new Error("Invalid link input");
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
  const imagePath =
    link.imagePath !== null ? assertMediaPath(link.imagePath, "links") : null;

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
        image_url: imagePath ? publicUrlFor(imagePath) : null,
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

    refreshPublicPage();
    return { id: String(inserted.id) };
  }

  const id = assertUuid(link.id);

  let oldImagePath: string | null = null;
  if (imagePath !== null) {
    const { data: existing, error: readError } = await supabase
      .from("featured_links")
      .select("image_url")
      .eq("id", id)
      .single();
    if (readError || !existing) {
      throw new Error("Failed to load link");
    }
    oldImagePath = pathFromPublicUrl(
      typeof existing.image_url === "string" ? existing.image_url : null,
    );
  }

  const updatePayload: Record<string, string | boolean | null> = {
    title,
    url,
    desc_th: emptyToNull(descTh),
    desc_en: emptyToNull(descEn),
    is_visible: link.isVisible,
  };

  if (imagePath !== null) {
    updatePayload.image_url = publicUrlFor(imagePath);
  }

  const { data, error } = await supabase
    .from("featured_links")
    .update(updatePayload)
    .eq("id", id)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to update link");
  }

  refreshPublicPage();

  if (imagePath !== null && oldImagePath && oldImagePath !== imagePath) {
    await removeFiles(supabase, [oldImagePath]);
  }
}

export async function deleteLink(id: string): Promise<void> {
  await requireAdmin();

  const validId = assertUuid(id);
  const supabase = await createSupabaseAuthClient();

  const { data: existing, error: readError } = await supabase
    .from("featured_links")
    .select("image_url")
    .eq("id", validId)
    .single();

  if (readError || !existing) {
    throw new Error("Failed to load link");
  }

  const oldImagePath = pathFromPublicUrl(
    typeof existing.image_url === "string" ? existing.image_url : null,
  );

  const { data, error } = await supabase
    .from("featured_links")
    .delete()
    .eq("id", validId)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to delete link");
  }

  refreshPublicPage();

  if (oldImagePath) {
    await removeFiles(supabase, [oldImagePath]);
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
  refreshPublicPage();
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

  refreshPublicPage();
}

export async function reorderPhotos(ids: string[]): Promise<void> {
  await requireAdmin();
  await reorderTable("gallery_photos", ids);
  refreshPublicPage();
}

export async function addPhotos(paths: string[]): Promise<GalleryPhoto[]> {
  await requireAdmin();

  if (!Array.isArray(paths) || paths.length < 1 || paths.length > 6) {
    throw new Error("Invalid photo paths");
  }

  const validPaths = paths.map((path) => assertMediaPath(path, "gallery"));
  if (new Set(validPaths).size !== validPaths.length) {
    throw new Error("Duplicate photo paths");
  }

  const supabase = await createSupabaseAuthClient();
  const { data: existingRows, error: countError } = await supabase
    .from("gallery_photos")
    .select("position")
    .order("position", { ascending: false });

  if (countError || !existingRows) {
    await removeFiles(supabase, validPaths);
    throw new Error("Failed to load gallery");
  }

  if (existingRows.length + validPaths.length > 6) {
    await removeFiles(supabase, validPaths);
    throw new Error("Gallery limit exceeded");
  }

  const maxPos =
    existingRows.length > 0 && typeof existingRows[0].position === "number"
      ? existingRows[0].position
      : 0;

  const insertPayload = validPaths.map((path, idx) => ({
    image_url: publicUrlFor(path),
    caption_th: null,
    caption_en: null,
    position: maxPos + idx + 1,
  }));

  const { data: inserted, error: insertError } = await supabase
    .from("gallery_photos")
    .insert(insertPayload)
    .select("id, image_url, caption_th, caption_en, position")
    .overrideTypes<GalleryPhotoRow[], { merge: false }>();

  if (insertError || !inserted) {
    await removeFiles(supabase, validPaths);
    throw new Error("Failed to insert photos");
  }

  refreshPublicPage();
  return mapGalleryPhotoRows(inserted);
}

export async function deletePhoto(id: string): Promise<void> {
  await requireAdmin();

  const validId = assertUuid(id);
  const supabase = await createSupabaseAuthClient();

  const { data: existing, error: readError } = await supabase
    .from("gallery_photos")
    .select("image_url")
    .eq("id", validId)
    .single();

  if (readError || !existing) {
    throw new Error("Failed to load photo");
  }

  const oldImagePath = pathFromPublicUrl(
    typeof existing.image_url === "string" ? existing.image_url : null,
  );

  const { data, error } = await supabase
    .from("gallery_photos")
    .delete()
    .eq("id", validId)
    .select("id");

  if (error || !data || data.length !== 1) {
    throw new Error("Failed to delete photo");
  }

  refreshPublicPage();

  if (oldImagePath) {
    await removeFiles(supabase, [oldImagePath]);
  }
}

export async function discardUpload(path: string): Promise<void> {
  await requireAdmin();

  try {
    const validPath = assertAnyMediaPath(path);
    const url = publicUrlFor(validPath);
    const supabase = await createSupabaseAuthClient();

    const [profileRes, linksRes, photosRes] = await Promise.all([
      supabase.from("profile").select("id").eq("cover_url", url).limit(1),
      supabase.from("featured_links").select("id").eq("image_url", url).limit(1),
      supabase.from("gallery_photos").select("id").eq("image_url", url).limit(1),
    ]);

    if (profileRes.error || linksRes.error || photosRes.error) {
      return;
    }

    const inUse =
      (profileRes.data?.length ?? 0) > 0 ||
      (linksRes.data?.length ?? 0) > 0 ||
      (photosRes.data?.length ?? 0) > 0;

    if (!inUse) {
      await removeFiles(supabase, [validPath]);
    }
  } catch {
    // Swallowed intentionally after requireAdmin.
  }
}
