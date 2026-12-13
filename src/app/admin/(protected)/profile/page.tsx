import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProfileEditor } from "@/components/admin/ProfileEditor";
import { mockData } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default function AdminProfilePage() {
  return (
    <AdminShell active="profile" logoutAction={logout}>
      <ProfileEditor profile={mockData.profile} />
    </AdminShell>
  );
}
