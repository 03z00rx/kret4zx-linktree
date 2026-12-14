import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import {
  addPhotos,
  deletePhoto,
  discardUpload,
  reorderPhotos,
  saveCaption,
} from "@/app/admin/(protected)/data-actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryEditor } from "@/components/admin/GalleryEditor";
import { getAdminData } from "@/lib/admin-data";
import { previewVersion } from "@/lib/preview-version";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default async function AdminGalleryPage() {
  const data = await getAdminData();

  return (
    <AdminShell
      active="gallery"
      logoutAction={logout}
      previewVersion={previewVersion(data)}
    >
      <GalleryEditor
        photos={data.photos}
        onAddPhotos={addPhotos}
        onSaveCaption={saveCaption}
        onDelete={deletePhoto}
        onReorder={reorderPhotos}
        onDiscardUpload={discardUpload}
      />
    </AdminShell>
  );
}
