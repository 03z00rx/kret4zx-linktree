import Image from "next/image";
import { EditCard } from "@/components/admin/EditCard";
import { Field } from "@/components/admin/Field";
import type { Profile } from "@/lib/types";

export function ProfileEditor({ profile }: { profile: Profile }) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="hidden font-hand text-[26px] font-normal text-forest md:block">
        โปรไฟล์
      </h2>

      <EditCard title="โปรไฟล์">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(220px,260px)_1fr]">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-[15px] font-semibold text-ink">รูปปก</h3>
            <div className="relative aspect-[390/462] w-full overflow-hidden rounded-xl bg-sage-light">
              {profile.coverUrl ? (
                <Image
                  src={profile.coverUrl}
                  alt="รูปปกปัจจุบัน"
                  fill
                  sizes="(min-width: 768px) 260px, 100vw"
                  className="object-cover"
                  style={{
                    objectPosition: `${profile.coverFocusX}% ${profile.coverFocusY}%`,
                  }}
                />
              ) : null}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[58%] bottom-0 border-t-[1.5px] border-dashed border-card bg-[linear-gradient(to_bottom,rgb(246_242_231/0.15),rgb(246_242_231/0.75))]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-[calc(58%+6px)] rounded-full bg-forest-deep/78 px-2 py-0.5 text-[11px] text-card"
              >
                ช่วงจาง · ชื่อ+ไอคอนอยู่ตรงนี้
              </span>
            </div>

            <label
              htmlFor="profile-cover"
              className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-sand bg-white px-4 text-sm font-semibold text-forest"
            >
              เปลี่ยนรูป
              <input
                id="profile-cover"
                type="file"
                accept="image/*"
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex flex-col gap-3">
            <Field
              id="brand-name"
              label="ชื่อแบรนด์"
              defaultValue={profile.brandName}
            />
            <Field
              id="bio-th"
              label="แนะนำตัว"
              chip="TH"
              multiline
              defaultValue={profile.bioTh}
            />
            <Field
              id="bio-en"
              label="แนะนำตัว"
              chip="EN"
              multiline
              defaultValue={profile.bioEn ?? ""}
            />
            <Field
              id="bio-deco"
              label="บรรทัดตกแต่ง (ใช้ทั้งสองภาษา)"
              defaultValue={profile.bioDeco ?? ""}
            />
          </div>
        </div>
      </EditCard>
    </div>
  );
}
