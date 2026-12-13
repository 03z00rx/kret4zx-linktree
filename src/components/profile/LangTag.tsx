"use client";

import { useLang } from "@/components/i18n/LangProvider";

const BUTTON_BASE =
  "min-h-9 min-w-8 cursor-pointer border-b-[1.5px] px-1 pt-3 pb-0.5 font-hand text-[15px] tracking-[0.04em]";

export function LangTag() {
  const { lang, setLang } = useLang();

  return (
    <div className="absolute right-5 top-[env(safe-area-inset-top)] z-[2] flex flex-col items-center">
      <span aria-hidden="true" className="h-3.5 w-[1.5px] bg-card" />
      <div className="relative origin-top -rotate-[4deg] rounded-[4px_4px_10px_10px] border border-sand bg-card p-[3px] shadow-[0_3px_6px_rgb(62_74_51/.25)]">
        <div className="flex items-center gap-1 rounded-[2px_2px_8px_8px] border border-dashed border-stitch px-2 pt-0.5 pb-1">
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[5px] -ml-[3px] size-1.5 rounded-full border-[1.5px] border-stitch bg-cream"
          />
          <button
            type="button"
            aria-pressed={lang === "th"}
            onClick={() => setLang("th")}
            className={`${BUTTON_BASE} ${
              lang === "th"
                ? "border-olive text-forest"
                : "border-transparent text-muted"
            }`}
          >
            TH
          </button>
          <span aria-hidden="true" className="pt-2.5 text-[13px] text-sand">
            /
          </span>
          <button
            type="button"
            aria-pressed={lang === "en"}
            onClick={() => setLang("en")}
            className={`${BUTTON_BASE} ${
              lang === "en"
                ? "border-olive text-forest"
                : "border-transparent text-muted"
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </div>
  );
}
