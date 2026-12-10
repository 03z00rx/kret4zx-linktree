import { Bilingual } from "@/components/i18n/Bilingual";
import { dict } from "@/components/i18n/dict";
import type { SocialKind, SocialLink } from "@/lib/types";

type SocialConfig =
  | { type: "email" }
  | { type: "text"; label: string; text: string; sizeClass: string };

const SOCIAL_CONFIG: Record<SocialKind, SocialConfig> = {
  email: { type: "email" },
  instagram: {
    type: "text",
    label: "Instagram",
    text: "IG",
    sizeClass: "text-[15px]",
  },
  facebook: {
    type: "text",
    label: "Facebook",
    text: "FB",
    sizeClass: "text-[15px]",
  },
  tiktok: {
    type: "text",
    label: "TikTok",
    text: "TT",
    sizeClass: "text-[15px]",
  },
  x: {
    type: "text",
    label: "X",
    text: "X",
    sizeClass: "text-[16px]",
  },
};

const BUTTON_BASE =
  "flex size-[46px] items-center justify-center rounded-[14px] border border-sand bg-card/90 text-forest shadow-[0_2px_0_var(--color-sand-shadow)]";

export function SocialIcons({ socials }: { socials: SocialLink[] }) {
  const visible = socials.filter(
    (item) => item.isVisible && item.url.trim().length > 0,
  );

  if (visible.length === 0) {
    return null;
  }

  return (
    <div className="mt-3.5 flex justify-center gap-2.5">
      {visible.map((item) => {
        const config = SOCIAL_CONFIG[item.kind];
        const href = item.url.trim();

        if (config.type === "email") {
          return (
            <a key={item.id} href={href} className={BUTTON_BASE}>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
              <span className="sr-only">
                <Bilingual th={dict.th.email} en={dict.en.email} />
              </span>
            </a>
          );
        }

        return (
          <a
            key={item.id}
            href={href}
            aria-label={config.label}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BUTTON_BASE} font-hand ${config.sizeClass}`}
          >
            {config.text}
          </a>
        );
      })}
    </div>
  );
}
