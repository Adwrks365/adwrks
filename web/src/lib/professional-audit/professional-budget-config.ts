import { resolveVisibilityBudgetMicros, usdToMicros } from "@/lib/search-visibility/money-micros";
import {
  PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
  professionalAuditBudgetEnforced,
} from "./budget-config";

export const PROFESSIONAL_AUDIT_TOOL_ID = "professional_audit";
export const PROFESSIONAL_BUDGET_LANE = "professional" as const;

export function professionalBudgetStore(): "memory" | "supabase" | "off" {
  const raw = process.env.PROFESSIONAL_AUDIT_BUDGET_STORE?.trim().toLowerCase();
  if (raw === "memory" || raw === "mock") return "memory";
  if (raw === "off") return "off";
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (url && key) return "supabase";
  return "memory";
}

export function professionalBudgetRequired(): boolean {
  return professionalAuditBudgetEnforced() && professionalBudgetStore() === "supabase";
}

export function professionalDailyCapMicros(): number {
  return resolveVisibilityBudgetMicros(
    process.env.PROFESSIONAL_AUDIT_DAILY_BUDGET_MICROS,
    process.env.PROFESSIONAL_AUDIT_DAILY_BUDGET_USD,
    usdToMicros(PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD),
  );
}

export function professionalMonthlyCapMicros(): number {
  return resolveVisibilityBudgetMicros(
    process.env.PROFESSIONAL_AUDIT_MONTHLY_BUDGET_MICROS,
    process.env.PROFESSIONAL_AUDIT_MONTHLY_BUDGET_USD,
    usdToMicros(PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD),
  );
}

export function professionalPerRunCapMicros(): number {
  return resolveVisibilityBudgetMicros(
    process.env.PROFESSIONAL_AUDIT_PER_RUN_BUDGET_MICROS,
    process.env.PROFESSIONAL_AUDIT_PER_RUN_BUDGET_USD,
    usdToMicros(PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD),
  );
}

export function professionalToolDailyCapMicros(): number {
  return resolveVisibilityBudgetMicros(
    process.env.PROFESSIONAL_AUDIT_TOOL_DAILY_BUDGET_MICROS,
    process.env.PROFESSIONAL_AUDIT_TOOL_DAILY_BUDGET_USD,
    professionalDailyCapMicros(),
  );
}