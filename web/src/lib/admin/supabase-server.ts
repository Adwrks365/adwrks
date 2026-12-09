import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  ADMIN_REMEMBER_MARKER_COOKIE,
  ADMIN_REMEMBER_ME_MAX_AGE_SEC,
} from "./session-cookies";
import { assertAgencySupabaseUrl } from "./supabase-target";

export function adminAuthConfigured(): boolean {
  const url = process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anon);
}

type AdminServerClientOptions = {
  /** When set, auth cookies use this max-age; omit for session cookies (browser closes). */
  cookieMaxAgeSec?: number;
};

export async function createAdminServerClient(options?: AdminServerClientOptions) {
  const url = assertAgencySupabaseUrl(
    process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
  );
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();
  if (!anonKey) throw new Error("missing_supabase_anon_key");

  const cookieStore = await cookies();
  const remembered = cookieStore.get(ADMIN_REMEMBER_MARKER_COOKIE)?.value === "1";
  const maxAge =
    options?.cookieMaxAgeSec ??
    (remembered ? ADMIN_REMEMBER_ME_MAX_AGE_SEC : undefined);
  return createServerClient(url, anonKey, {
    cookieOptions: {
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      ...(typeof maxAge === "number" ? { maxAge } : {}),
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options: cookieOpts }) => {
            const next: Record<string, unknown> = { ...cookieOpts };
            if (typeof maxAge === "number") next.maxAge = maxAge;
            cookieStore.set(name, value, next);
          });
        } catch {
          /* Server Component — ignore */
        }
      },
    },
  });
}

export function createAdminServiceClient() {
  const url = assertAgencySupabaseUrl(process.env.SUPABASE_URL?.trim());
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!key) throw new Error("missing_service_role");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}