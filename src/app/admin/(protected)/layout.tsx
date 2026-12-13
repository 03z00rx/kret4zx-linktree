import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";

export const instant = false;

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();
  return children;
}
