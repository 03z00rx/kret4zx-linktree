import type { SocialKind } from "@/lib/types";

export type ProfileInput = {
  brandName: string;
  bioTh: string;
  bioEn: string;
  bioDeco: string;
  cover: File | null;
};

export type SocialInput = {
  kind: SocialKind;
  url: string;
  isVisible: boolean;
  position: number;
};

export type LinkInput = {
  id: string | null;
  title: string;
  url: string;
  descTh: string;
  descEn: string;
  isVisible: boolean;
  image: File | null;
};

export type CaptionInput = {
  captionTh: string;
  captionEn: string;
};
