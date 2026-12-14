import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import { saveSocials } from "@/app/admin/(protected)/data-actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { SocialEditor } from "@/components/admin/SocialEditor";
import { getAdminData } from "@/lib/admin-data";
import { previewVersion } from "@/lib/preview-version";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default async function AdminSocialPage() {
  const data = await getAdminData();

  return (
    <AdminShell
      active="social"
      logoutAction={logout}
      previewVersion={previewVersion(data)}
    >
      <SocialEditor socials={data.socials} onSave={saveSocials} />
    </AdminShell>
  );
}
