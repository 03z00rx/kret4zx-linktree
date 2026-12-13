import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import {
  deletePhotoNotYet,
  reorderPhotos,
  saveCaption,
  uploadPhotosNotYet,
} from "@/app/admin/(protected)/data-actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryEditor } from "@/components/admin/GalleryEditor";
import { getAdminData } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default async function AdminGalleryPage() {
  const data = await getAdminData();

  return (
    <AdminShell active="gallery" logoutAction={logout}>
      <GalleryEditor
        photos={data.photos}
        onSaveCaption={saveCaption}
        onReorder={reorderPhotos}
        onUpload={uploadPhotosNotYet}
        onDelete={deletePhotoNotYet}
      />
    </AdminShell>
  );
}
