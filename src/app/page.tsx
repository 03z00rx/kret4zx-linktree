import { Hero } from "@/components/profile/Hero";
import { mockData } from "@/lib/mock-data";

export default function Home() {
  return (
    <main className="min-h-dvh">
      <div className="mx-auto max-w-[430px]">
        <Hero profile={mockData.profile} socials={mockData.socials} />
      </div>
    </main>
  );
}
