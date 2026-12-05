import { assertVisibilityBudgetSupabaseProject } from "./supabase-project-guard";

export function utcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function parsePositiveInt(raw: string | undefined, fallback: number): number | null {
  const parsed = Number.parseInt(raw ?? String(fallback), 10);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

function parsePositiveUsd(raw: string | undefined, fallback: number): number | null {
  const parsed = Number.parseFloat(raw ?? String(fallback));
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

export function visibilityGlobalDailyReports(): number {
  return parsePositiveInt(process.env.VISIBILITY_GLOBAL_DAILY_REPORTS, 20) ?? 20;
}

export function visibilityDailySpendCapUsd(): number {
  return parsePositiveUsd(process.env.VISIBILITY_DAILY_SPEND_CAP_USD, 5) ?? 5;
}

export const VISIBILITY_PER_BROWSER_DAILY_LIMIT = Number.parseInt(
  process.env.SEARCH_VISIBILITY_DAILY_LIMIT ?? "1",
  10,
);

/** @deprecated use visibilityGlobalDailyReports() */
export const VISIBILITY_GLOBAL_DAILY_REPORTS = visibilityGlobalDailyReports();

/** @deprecated use visibilityDailySpendCapUsd() */
export const VISIBILITY_DAILY_SPEND_CAP_USD = visibilityDailySpendCapUsd();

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

export type VisibilityBudgetConfigValidity =
  | { ok: true }
  | { ok: false; reason: string };

export function validateVisibilityBudgetConfig(): VisibilityBudgetConfigValidity {
  if (parsePositiveInt(process.env.VISIBILITY_GLOBAL_DAILY_REPORTS, 20) === null) {
    return { ok: false, reason: "invalid_global_daily_reports" };
  }
  if (parsePositiveUsd(process.env.VISIBILITY_DAILY_SPEND_CAP_USD, 5) === null) {
    return { ok: false, reason: "invalid_daily_spend_cap" };
  }
  if (process.env.VISIBILITY_BUDGET_STORE?.trim().toLowerCase() === "memory" && isProductionOrPreviewDeploy()) {
    return { ok: false, reason: "memory_store_forbidden_in_deploy" };
  }
  if (visibilityBudgetStoreMode() === "supabase") {
    const cfg = getSupabaseBudgetConfig();
    if (!cfg) return { ok: false, reason: "supabase_not_configured" };
    const guard = assertVisibilityBudgetSupabaseProject(cfg.url);
    if (!guard.ok) return { ok: false, reason: guard.reason };
    if (
      (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") &&
      !process.env.VISIBILITY_BUDGET_SUPABASE_PROJECT_REF?.trim()
    ) {
      return { ok: false, reason: "project_ref_required" };
    }
  }
  return { ok: true };
}

export function getSupabaseBudgetConfig(): { url: string; secretKey: string; projectRef: string } | null {
  const url = (
    process.env.VISIBILITY_BUDGET_SUPABASE_URL ?? process.env.SUPABASE_URL
  )?.trim();
  const secretKey = (
    process.env.VISIBILITY_BUDGET_SUPABASE_SECRET_KEY ??
      process.env.SUPABASE_SECRET_KEY ??
      process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
  if (!url || !secretKey) return null;
  const guard = assertVisibilityBudgetSupabaseProject(url);
  if (!guard.ok) return null;
  return { url: url.replace(/\/$/, ""), secretKey, projectRef: guard.projectRef };
}

/** Admin diagnostics — dedicated secret only (no fallback). */
export function visibilityBudgetAdminSecret(): string | null {
  const trimmed = process.env.VISIBILITY_BUDGET_ADMIN_SECRET?.trim();
  return trimmed || null;
}

export function isProductionOrPreviewDeploy(): boolean {
  return process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview";
}