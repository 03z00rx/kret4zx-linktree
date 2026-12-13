import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return Response.json({ ok: false }, { status: 500 });
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.from("profile").select("id").limit(1);
    if (error) {
      return Response.json({ ok: false }, { status: 500 });
    }
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }

  return Response.json({ ok: true }, { status: 200 });
}
