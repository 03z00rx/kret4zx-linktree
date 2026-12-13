import { cacheLife } from "next/cache";
import { Bilingual } from "@/components/i18n/Bilingual";
import { dict } from "@/components/i18n/dict";
import { Flower } from "@/components/profile/decor/Flower";

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer({ brandName }: { brandName: string }) {
  const year = await getCurrentYear();

  return (
    <footer className="flex flex-col items-center gap-1.5 px-6 pt-[34px] pb-[30px]">
      <Flower />
      <p className="font-hand text-base text-forest">
        <Bilingual th={dict.th.thanks} en={dict.en.thanks} />
      </p>
      <p className="text-xs text-muted">
        © {year} {brandName}
      </p>
    </footer>
  );
}
