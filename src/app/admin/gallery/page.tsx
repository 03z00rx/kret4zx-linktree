import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryEditor } from "@/components/admin/GalleryEditor";
import { mockData } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default function AdminGalleryPage() {
  return (
    <AdminShell active="gallery">
      <GalleryEditor photos={mockData.photos} />
    </AdminShell>
  );
}
