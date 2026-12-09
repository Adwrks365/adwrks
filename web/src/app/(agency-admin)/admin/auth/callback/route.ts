import { NextResponse } from "next/server";
import { adminPasswordRecoverySafeNextPath } from "@/lib/admin/password-recovery";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = adminPasswordRecoverySafeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createAdminServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  const err = searchParams.get("error_description") ?? searchParams.get("error");
  const dest = new URL("/admin/reset-password/", origin);
  if (err) dest.searchParams.set("error", "link_expired");
  return NextResponse.redirect(dest);
}