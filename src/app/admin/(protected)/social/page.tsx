import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { SocialEditor } from "@/components/admin/SocialEditor";
import { mockData } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default function AdminSocialPage() {
  return (
    <AdminShell active="social" logoutAction={logout}>
      <SocialEditor socials={mockData.socials} />
    </AdminShell>
  );
}
