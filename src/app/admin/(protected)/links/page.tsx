import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { LinksEditor } from "@/components/admin/LinksEditor";
import { mockData } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default function AdminLinksPage() {
  return (
    <AdminShell active="links" logoutAction={logout}>
      <LinksEditor links={mockData.links} />
    </AdminShell>
  );
}
