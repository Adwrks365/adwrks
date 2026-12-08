import { parseUsdMicrosEnv, usdToMicros } from "./money-micros";

export type VisibilityUsageLane = "prod" | "qa";
export type VisibilityToolId = "visibility_free" | "visibility_pro" | "qa";

export function visibilityUsageLane(): VisibilityUsageLane {
  return process.env.VISIBILITY_USAGE_LANE?.trim().toLowerCase() === "qa" ? "qa" : "prod";
}

export function visibilityToolId(): VisibilityToolId {
  const raw = process.env.VISIBILITY_TOOL_ID?.trim().toLowerCase();
  if (raw === "visibility_pro") return "visibility_pro";
  if (raw === "qa") return "qa";
  return "visibility_free";
}

export function visibilityMaxFullChecksPerDay(): number {
  const parsed = Number.parseInt(process.env.VISIBILITY_MAX_FULL_CHECKS_PER_DAY ?? "20", 10);
  return Number.isFinite(parsed) ? Math.max(1, parsed) : 20;
}

export function visibilityDailyBudgetMicros(lane: VisibilityUsageLane = visibilityUsageLane()): number {
  if (lane === "qa") {
    return parseUsdMicrosEnv(process.env.VISIBILITY_QA_DAILY_BUDGET_MICROS ?? process.env.VISIBILITY_QA_DAILY_BUDGET_USD, usdToMicros(1));
  }
  return parseUsdMicrosEnv(process.env.VISIBILITY_DAILY_BUDGET_MICROS ?? process.env.VISIBILITY_DAILY_BUDGET_USD, usdToMicros(1));
}

export function visibilityProviderBalanceReserveMicros(): number {
  return parseUsdMicrosEnv(
    process.env.VISIBILITY_PROVIDER_BALANCE_RESERVE_MICROS ?? process.env.VISIBILITY_PROVIDER_BALANCE_RESERVE_USD,
    usdToMicros(1),
  );
}

export function visibilityProviderLowBalanceAlertMicros(): number {
  return parseUsdMicrosEnv(
    process.env.VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_MICROS ?? process.env.VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_USD,
    usdToMicros(5),
  );
}

export function visibilityBudgetEnforced(): boolean {
  const v = process.env.VISIBILITY_BUDGET_ENFORCE?.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes" || v === "on";
}

export const VISIBILITY_CACHE_TTL_HOURS = Number.parseInt(process.env.VISIBILITY_CACHE_TTL_HOURS ?? "6", 10) || 6;

export function visibilityOpenAiDailyBudgetMicros(): number {
  return parseUsdMicrosEnv(
    process.env.VISIBILITY_OPENAI_DAILY_BUDGET_MICROS ?? process.env.VISIBILITY_OPENAI_DAILY_BUDGET_USD,
    usdToMicros(1),
  );
}

export function visibilitySharedProviderPendingCapMicros(): number {
  return parseUsdMicrosEnv(
    process.env.VISIBILITY_SHARED_PENDING_CAP_MICROS ?? process.env.VISIBILITY_SHARED_PENDING_CAP_USD,
    usdToMicros(2),
  );
}