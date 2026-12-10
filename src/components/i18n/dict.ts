import type { Lang } from "@/lib/types";

type DictEntry = {
  links: string;
  gallery: string;
  hint: string;
  thanks: string;
  email: string;
};

export const dict = {
  th: {
    links: "ลิงก์แนะนำ",
    gallery: "ผลงาน",
    hint: "แตะรูปเพื่อดูรูปถัดไป",
    thanks: "ขอบคุณที่แวะมานะ ♡ ⋆🐾°",
    email: "อีเมล",
  },
  en: {
    links: "Featured links",
    gallery: "Gallery",
    hint: "Tap the photo for the next one",
    thanks: "thank you for visiting ♡ ⋆🐾°",
    email: "Email",
  },
} satisfies Record<Lang, DictEntry>;

export function pick(lang: Lang, th: string, en: string | null): string {
  if (lang === "en" && en !== null && en.trim().length > 0) {
    return en;
  }
  return th;
}
