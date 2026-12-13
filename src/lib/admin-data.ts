import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase/auth-server";
import {
  mapFeaturedLinkRows,
  mapGalleryPhotoRows,
  mapProfileRow,
  mapSocialRows,
  type FeaturedLinkRow,
  type GalleryPhotoRow,
  type ProfileRow,
  type SocialLinkRow,
} from "@/lib/supabase/rows";
import type { ProfileData } from "@/lib/types";

export async function getAdminData(): Promise<ProfileData> {
  await requireAdmin();

  const supabase = await createSupabaseAuthClient();

  const [profileRes, socialsRes, linksRes, photosRes] = await Promise.all([
    supabase
      .from("profile")
      .select(
        "brand_name, bio_th, bio_en, bio_deco, cover_url, cover_focus_x, cover_focus_y",
      )
      .eq("id", 1)
      .single<ProfileRow>(),
    supabase
      .from("social_links")
      .select("id, kind, url, position, is_visible")
      .order("position", { ascending: true })
      .overrideTypes<SocialLinkRow[], { merge: false }>(),
    supabase
      .from("featured_links")
      .select(
        "id, title, url, image_url, desc_th, desc_en, position, is_visible",
      )
      .order("position", { ascending: true })
      .overrideTypes<FeaturedLinkRow[], { merge: false }>(),
    supabase
      .from("gallery_photos")
      .select("id, image_url, caption_th, caption_en, position")
      .order("position", { ascending: true })
      .limit(6)
      .overrideTypes<GalleryPhotoRow[], { merge: false }>(),
  ]);

  if (profileRes.error || !profileRes.data) {
    throw new Error("Failed to load profile");
  }
  if (socialsRes.error) {
    throw new Error("Failed to load social_links");
  }
  if (linksRes.error) {
    throw new Error("Failed to load featured_links");
  }
  if (photosRes.error) {
    throw new Error("Failed to load gallery_photos");
  }

  return {
    profile: mapProfileRow(profileRes.data),
    socials: mapSocialRows(socialsRes.data),
    links: mapFeaturedLinkRows(linksRes.data),
    photos: mapGalleryPhotoRows(photosRes.data),
  };
}
