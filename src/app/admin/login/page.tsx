import type { Metadata } from "next";
import { LoginFormClient } from "@/app/admin/login/LoginFormClient";

export const metadata: Metadata = {
  title: "แก้ไขข้อมูล · Kret4zx",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-gingham px-6 py-10">
      <LoginFormClient />
    </main>
  );
}
