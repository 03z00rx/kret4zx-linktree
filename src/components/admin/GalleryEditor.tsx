import Image from "next/image";
import { EditCard } from "@/components/admin/EditCard";
import { Field } from "@/components/admin/Field";
import { MoveButtons } from "@/components/admin/MoveButtons";
import type { GalleryPhoto } from "@/lib/types";

export function GalleryEditor({
  photos,
  selectedId,
}: {
  photos: GalleryPhoto[];
  selectedId?: string;
}) {
  const items = photos.slice(0, 6);
  const isFull = items.length >= 6;
  const foundIndex = selectedId
    ? items.findIndex((p) => p.id === selectedId)
    : 0;
  const selectedIndex =
    items.length > 0 ? (foundIndex >= 0 ? foundIndex : 0) : -1;
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="hidden font-hand text-[26px] font-normal text-forest md:block">
        ผลงาน
      </h2>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.15fr_1fr] md:items-start">
        <EditCard title="ผลงาน" footer={null}>
          <label
            htmlFor="gallery-upload"
            className={`flex min-h-[120px] flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-sage-mid bg-cream px-4 py-4 text-center ${
              isFull
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer text-forest"
            }`}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-forest"
            >
              <path d="M12 16V4" />
              <path d="M7 9l5-5 5 5" />
              <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
            </svg>
            <span className="text-[15px] font-semibold text-forest">
              {isFull ? "ครบ 6 รูปแล้ว" : "เพิ่มรูป"}
            </span>
            {!isFull ? (
              <span className="text-[13px] text-muted">
                แตะหรือคลิกเพื่อเลือกรูป · เลือกได้หลายรูป ·
                ระบบย่อขนาดให้อัตโนมัติ
              </span>
            ) : null}
            <input
              id="gallery-upload"
              type="file"
              accept="image/*"
              multiple
              disabled={isFull}
              className="sr-only"
            />
          </label>

          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">ยังไม่มีรูป</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div>
                <h3 className="font-hand text-lg font-normal text-forest">
                  รูปผลงาน ({items.length} / 6)
                </h3>
                <p className="text-[13px] text-muted">
                  กด ↑ ↓ เพื่อสลับลำดับ · แตะรูปเพื่อใส่คำบรรยาย
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {items.map((photo, idx) => {
                  const isSelected = idx === selectedIndex;

                  return (
                    <button
                      key={photo.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`รูป ${idx + 1}`}
                      className={`relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-sage-light text-xs text-forest ${
                        isSelected
                          ? "border-[3px] border-forest"
                          : "border border-sand-light"
                      }`}
                    >
                      {photo.imageUrl ? (
                        <Image
                          src={photo.imageUrl}
                          alt={photo.captionTh?.trim() || `รูป ${idx + 1}`}
                          fill
                          sizes="(min-width: 768px) 150px, 30vw"
                          className="object-cover"
                        />
                      ) : (
                        <span>รูป {idx + 1}</span>
                      )}
                      <span
                        aria-hidden="true"
                        className="absolute left-1.5 top-1.5 flex size-[22px] items-center justify-center rounded-md bg-card/92 text-[11px] font-semibold text-forest"
                      >
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </EditCard>

        {selected ? (
          <EditCard
            title={`แก้ไข รูป ${selectedIndex + 1}`}
            header={
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="min-w-0 flex-1 font-hand text-[22px] font-normal text-forest">
                  แก้ไข รูป {selectedIndex + 1}
                </h3>
                <div className="flex items-center gap-2">
                  <MoveButtons
                    label={`รูป ${selectedIndex + 1}`}
                    canUp={selectedIndex > 0}
                    canDown={selectedIndex < items.length - 1}
                  />
                  <button
                    type="button"
                    className="min-h-10 cursor-pointer rounded-[10px] border border-danger-line bg-white px-3 text-sm font-semibold text-danger"
                  >
                    ลบรูปนี้
                  </button>
                </div>
              </div>
            }
          >
            <div className="relative mx-auto flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-[14px] bg-sage-light text-sm text-forest">
              {selected.imageUrl ? (
                <Image
                  src={selected.imageUrl}
                  alt={selected.captionTh?.trim() || `รูป ${selectedIndex + 1}`}
                  fill
                  sizes="260px"
                  className="object-cover"
                />
              ) : (
                <span>รูป {selectedIndex + 1}</span>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <Field
                id="gallery-caption-th"
                label="คำบรรยาย"
                chip="TH"
                defaultValue={selected.captionTh ?? ""}
                placeholder="คำบรรยายรูป"
              />
              <Field
                id="gallery-caption-en"
                label="คำบรรยาย"
                chip="EN"
                defaultValue={selected.captionEn ?? ""}
                placeholder="Photo caption"
              />
            </div>
          </EditCard>
        ) : null}
      </div>
    </div>
  );
}
