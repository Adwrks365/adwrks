export type VisibilityUsageLane = "prod" | "qa";

export function visibilityUsageLane(): VisibilityUsageLane {
  return process.env.VISIBILITY_USAGE_LANE?.trim().toLowerCase() === "qa" ? "qa" : "prod";
}

export function visibilityMaxFullChecksPerDay(): number {
  const parsed = Number.parseInt(process.env.VISIBILITY_MAX_FULL_CHECKS_PER_DAY ?? "20", 10);
  return Number.isFinite(parsed) ? Math.max(1, parsed) : 20;
}

export function visibilityDailyCreditCap(lane: VisibilityUsageLane = visibilityUsageLane()): number {
  if (lane === "qa") {
    const qa = Number.parseInt(process.env.VISIBILITY_QA_DAILY_CREDIT_CAP ?? "500", 10);
    return Number.isFinite(qa) ? Math.max(1, qa) : 500;
  }
  const parsed = Number.parseInt(process.env.VISIBILITY_DAILY_CREDIT_CAP ?? "2000", 10);
  return Number.isFinite(parsed) ? Math.max(1, parsed) : 2000;
}

export function visibilityCreditReserve(): number {
  const parsed = Number.parseInt(process.env.VISIBILITY_CREDIT_RESERVE ?? "500", 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 500;
}

export function visibilityProviderLowBalanceAlert(): number {
  const parsed = Number.parseInt(process.env.VISIBILITY_PROVIDER_LOW_BALANCE_ALERT ?? "2500", 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 2500;
}

export const VISIBILITY_CACHE_TTL_HOURS = 6;