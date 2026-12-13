"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Bilingual } from "@/components/i18n/Bilingual";
import { dict, pick } from "@/components/i18n/dict";
import { useLang } from "@/components/i18n/LangProvider";
import { Butterfly } from "@/components/profile/decor/Butterfly";
import { Ivy } from "@/components/profile/decor/Ivy";
import type { GalleryPhoto } from "@/lib/types";

const SLOTS = [
  { rot: -3, x: 0, zIndex: 3 },
  { rot: 5, x: 14, zIndex: 2 },
  { rot: -7, x: -14, zIndex: 1 },
] as const;

const SWIPE_THRESHOLD = 40;

export function PolaroidStack({ photos }: { photos: GalleryPhoto[] }) {
  const { lang } = useLang();
  const [index, setIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);

  const items = photos.slice(0, 6);
  const n = items.length;

  if (n === 0) {
    return null;
  }

  const currentIndex = index % n;
  const visibleCount = Math.min(3, n);
  const slotOrder = Array.from(
    { length: visibleCount },
    (_, idx) => visibleCount - 1 - idx,
  );

  const goNext = () => setIndex((prev) => (prev + 1) % n);
  const goPrev = () => setIndex((prev) => (prev - 1 + n) % n);

  const ariaLabel = pick(lang, dict.th.hint, dict.en.hint);

  return (
    <section className="relative overflow-x-clip px-6 pt-[30px]">
      <div className="flex items-center gap-2">
        <h2 className="font-hand text-2xl font-normal text-forest">
          <Bilingual th={dict.th.gallery} en={dict.en.gallery} />
        </h2>
        <Butterfly />
      </div>

      <Ivy className="pointer-events-none absolute -right-1.5 top-[60px]" />

      <button
        type="button"
        aria-label={ariaLabel}
        onPointerDown={(e) => {
          didSwipe.current = false;
          pointerStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (pointerStartX.current === null) {
            return;
          }
          const dx = e.clientX - pointerStartX.current;
          pointerStartX.current = null;
          if (Math.abs(dx) > SWIPE_THRESHOLD) {
            didSwipe.current = true;
            if (dx < 0) {
              goNext();
            } else {
              goPrev();
            }
          }
        }}
        onPointerCancel={() => {
          pointerStartX.current = null;
        }}
        onClick={() => {
          if (didSwipe.current) {
            didSwipe.current = false;
            return;
          }
          goNext();
        }}
        className="relative block h-[380px] w-full cursor-pointer touch-pan-y"
      >
        {slotOrder.map((k) => {
          const photo = items[(currentIndex + k) % n];
          const slot = SLOTS[k];
          const captionTh = photo.captionTh?.trim() || null;

          return (
            <span
              key={photo.id}
              className="absolute left-1/2 top-6 w-[min(260px,68vw)] border border-sand-shadow bg-paper px-3 pt-3 pb-4 shadow-[0_6px_14px_rgb(62_74_51/.16)] transition-transform duration-200 ease-out motion-reduce:transition-none"
              style={{
                transform: `translateX(calc(-50% + ${slot.x}px)) rotate(${slot.rot}deg)`,
                zIndex: slot.zIndex,
              }}
            >
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -ml-[38px] h-[22px] w-[76px] -rotate-3 bg-sand/62"
              />
              {photo.imageUrl ? (
                <span className="relative block aspect-square w-full overflow-hidden">
                  <Image
                    src={photo.imageUrl}
                    alt={captionTh ?? ""}
                    fill
                    sizes="(min-width: 390px) 236px, 60vw"
                    className="object-cover"
                  />
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="relative block aspect-square w-full overflow-hidden bg-sage-light"
                />
              )}
              {captionTh ? (
                <span className="block break-words pt-2.5 text-center font-hand text-[17px] text-ink">
                  <Bilingual th={captionTh} en={photo.captionEn} />
                </span>
              ) : null}
            </span>
          );
        })}
      </button>

      <p className="text-center text-[13px] text-muted" aria-live="polite">
        <Bilingual th={dict.th.hint} en={dict.en.hint} /> · {currentIndex + 1} /{" "}
        {n}
      </p>
    </section>
  );
}
