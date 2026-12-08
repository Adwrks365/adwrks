export type VisibilityBudgetBackend = "memory" | "supabase" | "off";

export function visibilityBudgetStore(): VisibilityBudgetBackend {
  if (process.env.VISIBILITY_KILL_SWITCH?.trim().toLowerCase() === "on") return "off";
  const raw = process.env.VISIBILITY_BUDGET_STORE?.trim().toLowerCase();
  if (raw === "memory") return "memory";
  if (raw === "off") return "off";
  if (process.env.SUPABASE_URL?.trim() && (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim()) {
    return "supabase";
  }
  return "off";
}

export function sharedVisitorQuotaEnabled(): boolean {
  return visibilityBudgetStore() === "supabase";
}

import { visibilityBudgetEnforced } from "./visibility-budget-config";

export function visibilityBudgetRequired(): boolean {
  return visibilityBudgetEnforced() && visibilityBudgetStore() !== "memory";
}

export function visibilityBudgetActive(): boolean {
  const store = visibilityBudgetStore();
  return store === "memory" || store === "supabase";
}