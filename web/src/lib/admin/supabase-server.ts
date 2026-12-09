import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  applyAdminAuthCookiePolicy,
  resolveAdminAuthCookiePersistence,
} from "./auth-cookie-policy";
import {
  ADMIN_REMEMBER_MARKER_COOKIE,
} from "./session-cookies";
import { assertAgencySupabaseUrl } from "./supabase-target";

export function adminAuthConfigured(): boolean {
  const url = process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anon);
}

type AdminServerClientOptions = {
  /** Login route: pass rememberMe to apply policy before marker cookie is written. */
  loginRememberMe?: boolean;
};

export async function createAdminServerClient(options?: AdminServerClientOptions) {
  const url = assertAgencySupabaseUrl(
    process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
  );
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();
  if (!anonKey) throw new Error("missing_supabase_anon_key");

  const cookieStore = await cookies();
  const marker = cookieStore.get(ADMIN_REMEMBER_MARKER_COOKIE)?.value;
  const persistence = resolveAdminAuthCookiePersistence(marker, options?.loginRememberMe);

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options: cookieOpts }) => {
            cookieStore.set(name, value, applyAdminAuthCookiePolicy(cookieOpts, persistence));
          });
        } catch {
          /* Server Component — middleware refresh handles cookie writes */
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