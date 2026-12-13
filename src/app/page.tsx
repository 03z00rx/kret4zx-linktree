import { LangProvider } from "@/components/i18n/LangProvider";
import { Hero } from "@/components/profile/Hero";
import { LangTag } from "@/components/profile/LangTag";
import { mockData } from "@/lib/mock-data";

export default function Home() {
  return (
    <LangProvider>
      <main className="min-h-dvh">
        <div className="relative mx-auto max-w-[430px]">
          <LangTag />
          <Hero profile={mockData.profile} socials={mockData.socials} />
        </div>
      </main>
    </LangProvider>
  );
}
