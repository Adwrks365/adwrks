/** Insytix tracking project — must not host visibility budget tables. */
export const BLOCKED_VISIBILITY_BUDGET_SUPABASE_REFS = new Set([
  "wogiywmqsluwqpacmeca",
]);

export function supabaseProjectRefFromUrl(url: string): string | null {
  try {
    const host = new URL(url).hostname.toLowerCase();
    const match = host.match(/^([a-z0-9-]+)\.supabase\.co$/);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

export type SupabaseProjectGuardResult =
  | { ok: true; projectRef: string }
  | { ok: false; reason: "missing_url" | "invalid_url" | "blocked_project" | "ref_mismatch" };

/**
 * Visibility budget must use a dedicated ADWRKS Supabase project.
 * Set VISIBILITY_BUDGET_SUPABASE_PROJECT_REF to the project ref (subdomain) and optionally
 * VISIBILITY_BUDGET_SUPABASE_URL instead of sharing SUPABASE_URL with other products.
 */
export function assertVisibilityBudgetSupabaseProject(url: string): SupabaseProjectGuardResult {
  const ref = supabaseProjectRefFromUrl(url);
  if (!ref) {
    return { ok: false, reason: url.trim() ? "invalid_url" : "missing_url" };
  }
  if (BLOCKED_VISIBILITY_BUDGET_SUPABASE_REFS.has(ref)) {
    return { ok: false, reason: "blocked_project" };
  }
  const required = process.env.VISIBILITY_BUDGET_SUPABASE_PROJECT_REF?.trim().toLowerCase();
  if (required && required !== ref) {
    return { ok: false, reason: "ref_mismatch" };
  }
  return { ok: true, projectRef: ref };
}