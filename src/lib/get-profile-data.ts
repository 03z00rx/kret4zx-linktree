import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  FeaturedLink,
  GalleryPhoto,
  Profile,
  ProfileData,
  SocialKind,
  SocialLink,
} from "@/lib/types";

type ProfileRow = {
  brand_name: string;
  bio_th: string;
  bio_en: string | null;
  bio_deco: string | null;
  cover_url: string | null;
  cover_focus_x: number;
  cover_focus_y: number;
};

type SocialLinkRow = {
  id: string;
  kind: string;
  url: string;
  position: number;
  is_visible: boolean;
};

type FeaturedLinkRow = {
  id: string;
  title: string;
  url: string;
  image_url: string | null;
  desc_th: string | null;
  desc_en: string | null;
  position: number;
  is_visible: boolean;
};

type GalleryPhotoRow = {
  id: string;
  image_url: string;
  caption_th: string | null;
  caption_en: string | null;
  position: number;
};

const SOCIAL_KINDS: ReadonlySet<string> = new Set<SocialKind>([
  "email",
  "instagram",
  "facebook",
  "tiktok",
  "x",
]);

function isSocialKind(value: string): value is SocialKind {
  return SOCIAL_KINDS.has(value);
}

export async function getProfileData(): Promise<ProfileData> {
  "use cache";
  cacheLife("days");
  cacheTag("profile");

  const supabase = createSupabaseServerClient();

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
    throw new Error("Failed to load profile from Supabase");
  }
  if (socialsRes.error) {
    throw new Error("Failed to load social_links from Supabase");
  }
  if (linksRes.error) {
    throw new Error("Failed to load featured_links from Supabase");
  }
  if (photosRes.error) {
    throw new Error("Failed to load gallery_photos from Supabase");
  }

  const profileRow = profileRes.data;
  const profile: Profile = {
    brandName: profileRow.brand_name,
    bioTh: profileRow.bio_th,
    bioEn: profileRow.bio_en,
    bioDeco: profileRow.bio_deco,
    coverUrl: profileRow.cover_url,
    coverFocusX: profileRow.cover_focus_x,
    coverFocusY: profileRow.cover_focus_y,
  };

  const socials: SocialLink[] = (socialsRes.data ?? []).flatMap((row) => {
    if (!isSocialKind(row.kind)) {
      return [];
    }
    return [
      {
        id: String(row.id),
        kind: row.kind,
        url: row.url,
        position: row.position,
        isVisible: row.is_visible,
      },
    ];
  });

  const links: FeaturedLink[] = (linksRes.data ?? []).map((row) => ({
    id: String(row.id),
    title: row.title,
    url: row.url,
    imageUrl: row.image_url,
    descTh: row.desc_th,
    descEn: row.desc_en,
    position: row.position,
    isVisible: row.is_visible,
  }));

  const photos: GalleryPhoto[] = (photosRes.data ?? []).map((row) => ({
    id: String(row.id),
    imageUrl: row.image_url,
    captionTh: row.caption_th,
    captionEn: row.caption_en,
    position: row.position,
  }));

  return { profile, socials, links, photos };
}
