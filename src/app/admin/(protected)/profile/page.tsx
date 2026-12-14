import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import {
  discardUpload,
  saveProfile,
} from "@/app/admin/(protected)/data-actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProfileEditor } from "@/components/admin/ProfileEditor";
import { getAdminData } from "@/lib/admin-data";
import { previewVersion } from "@/lib/preview-version";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default async function AdminProfilePage() {
  const data = await getAdminData();

  return (
    <AdminShell
      active="profile"
      logoutAction={logout}
      previewVersion={previewVersion(data)}
    >
      <ProfileEditor
        profile={data.profile}
        onSave={saveProfile}
        onDiscardUpload={discardUpload}
      />
    </AdminShell>
  );
}
