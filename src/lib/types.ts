export type Lang = "th" | "en";

export type Profile = {
  brandName: string;          // "Kret4zx"
  bioTh: string;
  bioEn: string | null;
  bioDeco: string | null;     // decorative line, the same in both languages
  coverUrl: string | null;
  coverFocusX: number;        // 0–100 (%), default 50
  coverFocusY: number;        // 0–100 (%), default 15
};

export type SocialKind = "email" | "instagram" | "facebook" | "tiktok" | "x";
export type SocialLink = { id: string; kind: SocialKind; url: string; position: number; isVisible: boolean };

export type FeaturedLink = {
  id: string; title: string; url: string; imageUrl: string | null;
  descTh: string | null; descEn: string | null; position: number; isVisible: boolean;
};

export type GalleryPhoto = { id: string; imageUrl: string | null; captionTh: string | null; captionEn: string | null; position: number };

export type ProfileData = {
  profile: Profile;
  socials: SocialLink[];          // already sorted by position
  links: FeaturedLink[];          // already sorted by position
  photos: GalleryPhoto[];         // sorted, max 6
};
