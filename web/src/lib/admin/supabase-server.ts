import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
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
  const maxAge = options?.cookieMaxAgeSec;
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
            cookieStore.set(name, value, {
              ...cookieOpts,
              ...(typeof maxAge === "number" ? { maxAge } : { maxAge: undefined }),
            });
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