import { redirect } from "next/navigation";
import { createSupabaseAuthClient } from "@/lib/supabase/auth-server";

// Call at the top of every admin Server Action (O9) and protected layout.
export async function requireAdmin(): Promise<{
  id: string;
  email: string | null;
}> {
  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/admin/login");
  }

  return {
    id: data.user.id,
    email: data.user.email ?? null,
  };
}
