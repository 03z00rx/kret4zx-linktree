import { pick } from "@/components/i18n/dict";

export function Bilingual({ th, en }: { th: string; en: string | null }) {
  const english = pick("en", th, en);

  if (english === th) {
    return th;
  }

  return (
    <>
      <span lang="th" className="only-th">
        {th}
      </span>
      <span lang="en" className="only-en">
        {english}
      </span>
    </>
  );
}
