"use server";

import { redirect } from "next/navigation";
import { createSupabaseAuthClient } from "@/lib/supabase/auth-server";

export type LoginState = {
  error: string | null;
  email?: string;
};

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");

  if (typeof rawEmail !== "string" || typeof rawPassword !== "string") {
    return { error: "ใส่อีเมลและรหัสผ่าน" };
  }

  const email = rawEmail.trim();
  const password = rawPassword;

  if (email.length === 0 || password.length === 0) {
    return { error: "ใส่อีเมลและรหัสผ่าน", email };
  }

  let hasAuthError = false;
  try {
    const supabase = await createSupabaseAuthClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      hasAuthError = true;
    }
  } catch {
    hasAuthError = true;
  }

  if (hasAuthError) {
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง", email };
  }

  redirect("/admin/profile");
}
