import { NextResponse } from "next/server";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

export async function POST(request: Request) {
  try {
    const supabase = await createAdminServerClient();
    await supabase.auth.signOut();
  } catch {
    /* ignore */
  }
  const origin = new URL(request.url).origin;
  const res = NextResponse.redirect(`${origin}/admin/login/?logged_out=1`, { status: 302 });
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  res.headers.set("Pragma", "no-cache");
  return res;
}