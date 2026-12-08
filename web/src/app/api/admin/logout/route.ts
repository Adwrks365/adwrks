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
  return NextResponse.redirect(`${origin}/admin/login/`, { status: 302 });
}