import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  applyAdminAuthCookiePolicyToBatch,
  resolveAdminAuthCookiePersistence,
} from "./auth-cookie-policy";
import { ADMIN_REMEMBER_MARKER_COOKIE } from "./session-cookies";
import { assertAgencySupabaseUrl } from "./supabase-target";

function adminSupabaseEnv(): { url: string; anonKey: string } | null {
  const url = assertAgencySupabaseUrl(
    process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
  );
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();
  if (!anonKey) return null;
  return { url, anonKey };
}

/** Refresh Supabase session cookies on the response (required for RSC + after browser restart). */
export async function refreshAdminAuthSession(request: NextRequest): Promise<NextResponse | null> {
  let env: { url: string; anonKey: string };
  try {
    const loaded = adminSupabaseEnv();
    if (!loaded) return null;
    env = loaded;
  } catch {
    return null;
  }

  const marker = request.cookies.get(ADMIN_REMEMBER_MARKER_COOKIE)?.value;
  const persistence = resolveAdminAuthCookiePersistence(marker);

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        const batch = applyAdminAuthCookiePolicyToBatch(
          cookiesToSet.map((c) => ({
            name: c.name,
            value: c.value,
            options: c.options as import("./auth-cookie-policy").AdminAuthCookieWriteOptions | undefined,
          })),
          persistence,
        );
        batch.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  await supabase.auth.getUser();

  response.headers.set("Cache-Control", "no-store");
  return response;
}

export function isAdminSessionRefreshPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/");
}