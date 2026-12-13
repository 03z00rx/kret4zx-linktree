import { LangProvider } from "@/components/i18n/LangProvider";
import { SideIvyLeft, SideIvyRight } from "@/components/profile/decor/Ivy";
import { FeaturedLinks } from "@/components/profile/FeaturedLinks";
import { Footer } from "@/components/profile/Footer";
import { Hero } from "@/components/profile/Hero";
import { LangTag } from "@/components/profile/LangTag";
import { PolaroidStack } from "@/components/profile/PolaroidStack";
import type { ProfileData } from "@/lib/types";

export function ProfilePage({ data }: { data: ProfileData }) {
  return (
    <LangProvider>
      <main className="relative min-h-dvh overflow-x-clip md:px-6 md:py-10">
        <SideIvyLeft className="pointer-events-none absolute top-[60px] left-[calc(50%-470px)] hidden min-[760px]:block" />
        <SideIvyRight className="pointer-events-none absolute top-[420px] left-[calc(50%+280px)] hidden min-[760px]:block" />
        <div className="relative mx-auto w-full max-w-[430px] bg-gingham md:overflow-hidden md:rounded-[28px] md:shadow-[0_18px_40px_rgb(62_74_51/.22),0_0_0_1px_rgb(205_186_148/.6)]">
          <LangTag />
          <Hero profile={data.profile} socials={data.socials} />
          <FeaturedLinks links={data.links} />
          <PolaroidStack photos={data.photos} />
          <Footer brandName={data.profile.brandName} />
        </div>
      </main>
    </LangProvider>
  );
}
