/** Adwrks.co.il Supabase project ref — reject any other host. */
export const AGENCY_SUPABASE_PROJECT_REF = "zdtdypwndphsytdsckto";

export function assertAgencySupabaseUrl(url: string | undefined): string {
  const trimmed = url?.trim();
  if (!trimmed) throw new Error("missing_supabase_url");
  let host: string;
  try {
    host = new URL(trimmed).hostname;
  } catch {
    throw new Error("invalid_supabase_url");
  }
  if (!host.startsWith(`${AGENCY_SUPABASE_PROJECT_REF}.`)) {
    throw new Error("supabase_project_mismatch");
  }
  return trimmed;
}