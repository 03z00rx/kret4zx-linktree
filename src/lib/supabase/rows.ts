import type {
  FeaturedLink,
  GalleryPhoto,
  Profile,
  SocialKind,
  SocialLink,
} from "@/lib/types";

export type ProfileRow = {
  brand_name: string;
  bio_th: string;
  bio_en: string | null;
  bio_deco: string | null;
  cover_url: string | null;
  cover_focus_x: number;
  cover_focus_y: number;
};

export type SocialLinkRow = {
  id: string;
  kind: string;
  url: string;
  position: number;
  is_visible: boolean;
};

export type FeaturedLinkRow = {
  id: string;
  title: string;
  url: string;
  image_url: string | null;
  desc_th: string | null;
  desc_en: string | null;
  position: number;
  is_visible: boolean;
};

export type GalleryPhotoRow = {
  id: string;
  image_url: string;
  caption_th: string | null;
  caption_en: string | null;
  position: number;
};

export const SOCIAL_KINDS: ReadonlySet<string> = new Set<SocialKind>([
  "email",
  "instagram",
  "facebook",
  "tiktok",
  "x",
]);

export function isSocialKind(value: string): value is SocialKind {
  return SOCIAL_KINDS.has(value);
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    brandName: row.brand_name,
    bioTh: row.bio_th,
    bioEn: row.bio_en,
    bioDeco: row.bio_deco,
    coverUrl: row.cover_url,
    coverFocusX: row.cover_focus_x,
    coverFocusY: row.cover_focus_y,
  };
}

export function mapSocialRows(rows: SocialLinkRow[] | null): SocialLink[] {
  return (rows ?? []).flatMap((row) => {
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
}

export function mapFeaturedLinkRows(
  rows: FeaturedLinkRow[] | null,
): FeaturedLink[] {
  return (rows ?? []).map((row) => ({
    id: String(row.id),
    title: row.title,
    url: row.url,
    imageUrl: row.image_url,
    descTh: row.desc_th,
    descEn: row.desc_en,
    position: row.position,
    isVisible: row.is_visible,
  }));
}

export function mapGalleryPhotoRows(
  rows: GalleryPhotoRow[] | null,
): GalleryPhoto[] {
  return (rows ?? []).map((row) => ({
    id: String(row.id),
    imageUrl: row.image_url,
    captionTh: row.caption_th,
    captionEn: row.caption_en,
    position: row.position,
  }));
}
