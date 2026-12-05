export function utcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export const VISIBILITY_PER_BROWSER_DAILY_LIMIT = Number.parseInt(
  process.env.SEARCH_VISIBILITY_DAILY_LIMIT ?? "1",
  10,
);

export const VISIBILITY_GLOBAL_DAILY_REPORTS = Number.parseInt(
  process.env.VISIBILITY_GLOBAL_DAILY_REPORTS ?? "20",
  10,
);

export const VISIBILITY_DAILY_SPEND_CAP_USD = Number.parseFloat(
  process.env.VISIBILITY_DAILY_SPEND_CAP_USD ?? "5",
);

/** Conservative OpenAI reserve for a full business visibility run (web search). */
export const OPENAI_VISIBILITY_RESERVE_USD = Number.parseFloat(
  process.env.OPENAI_VISIBILITY_RESERVE_USD ?? "0.18",
);

export type VisibilityBudgetStoreMode = "supabase" | "memory";

export function visibilityBudgetStoreMode(): VisibilityBudgetStoreMode {
  const raw = (process.env.VISIBILITY_BUDGET_STORE ?? "").trim().toLowerCase();
  if (raw === "memory") return "memory";
  if (raw === "supabase") return "supabase";
  if (process.env.NODE_ENV === "test") return "memory";
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") {
    return "supabase";
  }
  return "memory";
}

export function getSupabaseBudgetConfig(): { url: string; secretKey: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
  if (!url || !secretKey) return null;
  return { url: url.replace(/\/$/, ""), secretKey };
}

export function visibilityBudgetAdminSecret(): string | null {
  const candidates = [
    process.env.VISIBILITY_BUDGET_ADMIN_SECRET,
    process.env.SITE_CHECK_USAGE_SECRET,
    process.env.SEARCH_VISIBILITY_USAGE_SECRET,
  ];
  for (const value of candidates) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return null;
}