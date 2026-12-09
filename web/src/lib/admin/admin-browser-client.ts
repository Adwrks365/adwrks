"use client";

import { createBrowserClient } from "@supabase/ssr";
import { AGENCY_SUPABASE_PROJECT_REF } from "./supabase-target";

export function createAdminBrowserClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    `https://${AGENCY_SUPABASE_PROJECT_REF}.supabase.co`;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!key) throw new Error("missing_supabase_anon_key");
  if (!url.includes(AGENCY_SUPABASE_PROJECT_REF)) {
    throw new Error("supabase_project_mismatch");
  }
  return createBrowserClient(url, key);
}