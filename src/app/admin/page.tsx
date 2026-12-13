import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default function AdminIndexPage() {
  redirect("/admin/profile");
}
