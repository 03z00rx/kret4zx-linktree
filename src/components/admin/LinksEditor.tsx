import Image from "next/image";
import { EditCard } from "@/components/admin/EditCard";
import { Field } from "@/components/admin/Field";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { Switch } from "@/components/admin/Switch";
import type { FeaturedLink } from "@/lib/types";

export function LinksEditor({ links }: { links: FeaturedLink[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-hand text-[26px] font-normal text-forest">
          ลิงก์แนะนำ
        </h2>
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-xl border-[1.5px] border-dashed border-sage-mid bg-transparent px-4 text-sm font-semibold text-forest"
        >
          + เพิ่มลิงก์
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {links.map((link, idx) => {
          const displayName = link.title.trim() || "ลิงก์ใหม่";

          return (
            <EditCard
              key={link.id}
              title={displayName}
              header={
                <div className="flex items-center gap-2.5">
                  <MoveButtons
                    label={displayName}
                    canUp={idx > 0}
                    canDown={idx < links.length - 1}
                  />
                  <label
                    htmlFor={`link-image-${link.id}`}
                    className="relative flex size-[52px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border border-dashed border-sage-mid bg-sage-light text-[11px] font-semibold text-forest"
                  >
                    {link.imageUrl ? (
                      <Image
                        src={link.imageUrl}
                        alt=""
                        fill
                        sizes="52px"
                        className="object-cover"
                      />
                    ) : (
                      <span>+ รูป</span>
                    )}
                    <input
                      id={`link-image-${link.id}`}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                    />
                  </label>
                  <h3 className="min-w-0 flex-1 truncate font-hand text-[21px] font-normal text-ink">
                    {displayName}
                  </h3>
                  <button
                    type="button"
                    aria-label={`ลบ ${displayName}`}
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-danger-line bg-white text-danger"
                  >
                    <svg
                      aria-hidden="true"
                      focusable="false"
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M6 6l1 14h10l1-14" />
                    </svg>
                  </button>
                </div>
              }
            >
              <div className="flex flex-col gap-3">
                <Field
                  id={`link-title-${link.id}`}
                  label="ชื่อลิงก์"
                  defaultValue={link.title}
                  placeholder="เช่น Gank"
                />
                <Field
                  id={`link-url-${link.id}`}
                  label="URL"
                  type="url"
                  defaultValue={link.url}
                  placeholder="https://"
                />
                <Field
                  id={`link-desc-th-${link.id}`}
                  label="คำอธิบายสั้นๆ"
                  chip="TH"
                  defaultValue={link.descTh ?? ""}
                  placeholder="คำอธิบายสั้นๆ (TH)"
                />
                <Field
                  id={`link-desc-en-${link.id}`}
                  label="คำอธิบายสั้นๆ"
                  chip="EN"
                  defaultValue={link.descEn ?? ""}
                  placeholder="Short description (EN)"
                />
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-semibold text-ink">
                    แสดงบนหน้าเว็บ
                  </span>
                  <Switch
                    id={`link-visible-${link.id}`}
                    label={displayName}
                    checked={link.isVisible}
                  />
                </div>
              </div>
            </EditCard>
          );
        })}
      </div>
    </div>
  );
}
