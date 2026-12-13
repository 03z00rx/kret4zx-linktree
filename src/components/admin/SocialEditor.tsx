import { EditCard } from "@/components/admin/EditCard";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { Switch } from "@/components/admin/Switch";
import type { SocialKind, SocialLink } from "@/lib/types";

const ALL_KINDS: readonly SocialKind[] = [
  "email",
  "instagram",
  "facebook",
  "tiktok",
  "x",
];

const SOCIAL_META: Record<
  SocialKind,
  { name: string; placeholder: string; type: string }
> = {
  email: {
    name: "อีเมล",
    placeholder: "name@email.com",
    type: "email",
  },
  instagram: {
    name: "Instagram",
    placeholder: "https://instagram.com/…",
    type: "url",
  },
  facebook: {
    name: "Facebook",
    placeholder: "https://facebook.com/…",
    type: "url",
  },
  tiktok: {
    name: "TikTok",
    placeholder: "https://tiktok.com/@…",
    type: "url",
  },
  x: {
    name: "X",
    placeholder: "https://x.com/…",
    type: "url",
  },
};

export function SocialEditor({ socials }: { socials: SocialLink[] }) {
  const existingKinds = new Set(socials.map((s) => s.kind));
  const missing: SocialLink[] = ALL_KINDS.filter(
    (kind) => !existingKinds.has(kind),
  ).map((kind, idx) => ({
    id: `social-${kind}`,
    kind,
    url: "",
    position: socials.length + idx + 1,
    isVisible: false,
  }));

  const rows = [...socials, ...missing];

  return (
    <div className="flex flex-col gap-4">
      <h2 className="hidden font-hand text-[26px] font-normal text-forest md:block">
        ไอคอนโซเชียล
      </h2>

      <EditCard title="ไอคอนโซเชียล">
        <div className="divide-y divide-divider">
          {rows.map((item, idx) => {
            const meta = SOCIAL_META[item.kind];
            const inputId = `social-${item.kind}`;

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-2.5 py-3 first:pt-0 md:flex-nowrap md:gap-3.5"
              >
                <MoveButtons
                  label={meta.name}
                  canUp={idx > 0}
                  canDown={idx < rows.length - 1}
                  vertical
                />

                <div className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:gap-3.5">
                  <label
                    htmlFor={inputId}
                    className="text-sm font-semibold text-ink md:w-24 md:shrink-0"
                  >
                    {meta.name}
                  </label>
                  <input
                    id={inputId}
                    name={inputId}
                    type={meta.type}
                    defaultValue={item.url}
                    placeholder={meta.placeholder}
                    className="h-11 w-full min-w-0 flex-1 rounded-[10px] border border-sand bg-white px-3 text-base text-ink placeholder:text-muted/70"
                  />
                </div>

                <Switch
                  id={`social-visible-${item.kind}`}
                  label={meta.name}
                  checked={item.isVisible}
                />
              </div>
            );
          })}
        </div>

        <p className="text-[13px] text-muted">
          กด ↑ ↓ เพื่อสลับลำดับ · ปิดสวิตช์เพื่อซ่อนชั่วคราว
        </p>
      </EditCard>
    </div>
  );
}
