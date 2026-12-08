import { NextResponse } from "next/server";
import { createAdminServerClient, adminAuthConfigured } from "@/lib/admin/supabase-server";

export async function POST(request: Request) {
  if (!adminAuthConfigured()) {
    return NextResponse.json({ ok: false, message: "Auth not configured" }, { status: 503 });
  }
  const body = (await request.json()) as { email?: string; password?: string };
  const email = body.email?.trim();
  const password = body.password;
  if (!email || !password) {
    return NextResponse.json({ ok: false, message: "חסרים פרטים" }, { status: 400 });
  }

  const supabase = await createAdminServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return NextResponse.json({ ok: false, message: "אימייל או סיסמה שגויים" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("agency_admin_profiles")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!profile?.role) {
    await supabase.auth.signOut();
    return NextResponse.json({ ok: false, message: "אין הרשאת מנהל לחשבון זה" }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}