import Image from "next/image";
import { Bilingual } from "@/components/i18n/Bilingual";
import { dict } from "@/components/i18n/dict";
import { Sprig } from "@/components/profile/decor/Sprig";
import type { FeaturedLink } from "@/lib/types";

export function FeaturedLinks({ links }: { links: FeaturedLink[] }) {
  const visible = links.filter(
    (link) => link.isVisible && link.url.trim().length > 0,
  );

  if (visible.length === 0) {
    return null;
  }

  return (
    <section className="px-6 pt-3.5">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="font-hand text-2xl font-normal text-forest">
          <Bilingual th={dict.th.links} en={dict.en.links} />
        </h2>
        <Sprig />
      </div>
      <ul className="flex flex-col gap-3">
        {visible.map((link) => {
          const descTh = link.descTh?.trim() || null;

          return (
            <li key={link.id}>
              <a
                href={link.url.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 rounded-[18px] border border-sand-light bg-card p-2.5 shadow-[0_2px_0_var(--color-sand-shadow)]"
              >
                {link.imageUrl ? (
                  <span className="relative size-[60px] shrink-0 overflow-hidden rounded-xl">
                    <Image
                      src={link.imageUrl}
                      alt=""
                      fill
                      sizes="60px"
                      className="object-cover"
                    />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="relative size-[60px] shrink-0 overflow-hidden rounded-xl bg-sage-light"
                  />
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="break-words font-hand text-[19px] text-ink">
                    {link.title}
                  </span>
                  {descTh ? (
                    <span className="break-words text-[13px] text-muted">
                      <Bilingual th={descTh} en={link.descEn} />
                    </span>
                  ) : null}
                </span>
                <svg
                  aria-hidden="true"
                  focusable="false"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mr-1 shrink-0 text-olive"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
