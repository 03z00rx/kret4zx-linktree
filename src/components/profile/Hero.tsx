import Image from "next/image";
import { Bilingual } from "@/components/i18n/Bilingual";
import { SocialIcons } from "@/components/profile/SocialIcons";
import type { Profile, SocialLink } from "@/lib/types";

export function Hero({
  profile,
  socials,
}: {
  profile: Profile;
  socials: SocialLink[];
}) {
  const bioDeco = profile.bioDeco?.trim() || null;

  return (
    <header className="relative aspect-[390/462] w-full">
      {profile.coverUrl ? (
        <Image
          src={profile.coverUrl}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 768px) 430px, 100vw"
          className="object-cover [mask-image:linear-gradient(to_bottom,black_58%,transparent)]"
          style={{
            objectPosition: `${profile.coverFocusX}% ${profile.coverFocusY}%`,
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-sage-light [mask-image:linear-gradient(to_bottom,black_58%,transparent)]"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(246_242_231/0)_44%,rgb(246_242_231/0.66)_70%,rgb(246_242_231/0.5)_92%,rgb(246_242_231/0)_100%)]"
      />

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-3">
        <h1 className="font-brand text-[clamp(28px,9vw,36px)] leading-[1.25] tracking-[0.12em] text-white [-webkit-text-stroke:6px_var(--color-forest)] [paint-order:stroke_fill] [text-shadow:0_3px_0_rgb(62_74_51/.25)]">
          {profile.brandName}
        </h1>
        <p className="mt-1.5 max-w-[320px] text-center text-[15px] font-medium leading-[1.6] text-forest-deep text-balance">
          <Bilingual th={profile.bioTh} en={profile.bioEn} />
          {bioDeco ? (
            <>
              <br />
              {bioDeco}
            </>
          ) : null}
        </p>
        <SocialIcons socials={socials} />
      </div>
    </header>
  );
}
