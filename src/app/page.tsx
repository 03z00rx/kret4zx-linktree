import { LangProvider } from "@/components/i18n/LangProvider";
import { FeaturedLinks } from "@/components/profile/FeaturedLinks";
import { Hero } from "@/components/profile/Hero";
import { LangTag } from "@/components/profile/LangTag";
import { PolaroidStack } from "@/components/profile/PolaroidStack";
import { mockData } from "@/lib/mock-data";

export default function Home() {
  return (
    <LangProvider>
      <main className="min-h-dvh">
        <div className="relative mx-auto max-w-[430px]">
          <LangTag />
          <Hero profile={mockData.profile} socials={mockData.socials} />
          <FeaturedLinks links={mockData.links} />
          <PolaroidStack photos={mockData.photos} />
          <div className="h-10" />
        </div>
      </main>
    </LangProvider>
  );
}
