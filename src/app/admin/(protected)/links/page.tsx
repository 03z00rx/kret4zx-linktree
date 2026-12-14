import type { Metadata } from "next";
import { logout } from "@/app/admin/(protected)/actions";
import {
  deleteLink,
  discardUpload,
  reorderLinks,
  saveLink,
} from "@/app/admin/(protected)/data-actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { LinksEditor } from "@/components/admin/LinksEditor";
import { getAdminData } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default async function AdminLinksPage() {
  const data = await getAdminData();

  return (
    <AdminShell active="links" logoutAction={logout}>
      <LinksEditor
        links={data.links}
        onSave={saveLink}
        onDelete={deleteLink}
        onReorder={reorderLinks}
        onDiscardUpload={discardUpload}
      />
    </AdminShell>
  );
}
