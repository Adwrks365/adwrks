import {
  PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
  professionalAuditBudgetEnforced,
  professionalAuditPaidProvidersAllowed,
} from "./budget-config";
import { professionalGoogleVisibilityFirstRunGuardEnabled } from "./google-visibility-activation-guard";
import {
  professionalAuditModulePaidEnabled,
  professionalAuditModulePaidEnvName,
} from "./module-paid-activation";
import { PROFESSIONAL_SERP_CACHE_TTL_HOURS } from "./professional-google-visibility-cache";
import { professionalProviderPreflight } from "./professional-provider-preflight";
import { professionalBudgetStore } from "./professional-budget-config";
import type { ProfessionalAuditModuleId } from "./types";

export type ProfessionalAuditOpsStatus = {
  globalPaidAllowed: boolean;
  budgetStore: "memory" | "supabase" | "off";
  budgetEnforce: boolean;
  proposedCapsUsd: { daily: number; monthly: number; perRun: number };
  budgetEnvKeys: {
    store: "PROFESSIONAL_AUDIT_BUDGET_STORE";
    enforce: "PROFESSIONAL_AUDIT_BUDGET_ENFORCE";
    daily: "PROFESSIONAL_AUDIT_DAILY_BUDGET_USD | PROFESSIONAL_AUDIT_DAILY_BUDGET_MICROS";
    monthly: "PROFESSIONAL_AUDIT_MONTHLY_BUDGET_USD | PROFESSIONAL_AUDIT_MONTHLY_BUDGET_MICROS";
    perRun: "PROFESSIONAL_AUDIT_PER_RUN_BUDGET_USD | PROFESSIONAL_AUDIT_PER_RUN_BUDGET_MICROS";
    toolDaily: "PROFESSIONAL_AUDIT_TOOL_DAILY_BUDGET_USD";
  };
  providerBalanceEnv: {
    reserve: "VISIBILITY_PROVIDER_BALANCE_RESERVE_USD";
    alert: "VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_USD";
    sharedPending: "VISIBILITY_SHARED_PENDING_CAP_USD";
  };
  serpCacheTtlHours: number;
  serpCacheEnv: "PROFESSIONAL_AUDIT_SERP_CACHE_TTL_HOURS";
  firstRunGuardEnabled: boolean;
  firstRunGuardEnv: "PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD";
  moduleActivation: Record<
    Extract<ProfessionalAuditModuleId, "google_visibility" | "ai_visibility">,
    { enabled: boolean; envKey: string | null }
  >;
  providerPreflight: Awaited<ReturnType<typeof professionalProviderPreflight>> | null;
};

export async function buildProfessionalAuditOpsStatus(input: {
  estimatedMaxUsd: number;
  includeProviderBalanceCheck: boolean;
}): Promise<ProfessionalAuditOpsStatus> {
  const includeBalance =
    input.includeProviderBalanceCheck &&
    professionalAuditPaidProvidersAllowed() &&
    (professionalAuditModulePaidEnabled("google_visibility") || professionalAuditModulePaidEnabled("ai_visibility"));

  let providerPreflight: ProfessionalAuditOpsStatus["providerPreflight"] = null;
  if (includeBalance && input.estimatedMaxUsd > 0) {
    providerPreflight = await professionalProviderPreflight({ estimatedMaxUsd: input.estimatedMaxUsd });
  }

  return {
    globalPaidAllowed: professionalAuditPaidProvidersAllowed(),
    budgetStore: professionalBudgetStore(),
    budgetEnforce: professionalAuditBudgetEnforced(),
    proposedCapsUsd: {
      daily: PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
      monthly: PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
      perRun: PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
    },
    budgetEnvKeys: {
      store: "PROFESSIONAL_AUDIT_BUDGET_STORE",
      enforce: "PROFESSIONAL_AUDIT_BUDGET_ENFORCE",
      daily: "PROFESSIONAL_AUDIT_DAILY_BUDGET_USD | PROFESSIONAL_AUDIT_DAILY_BUDGET_MICROS",
      monthly: "PROFESSIONAL_AUDIT_MONTHLY_BUDGET_USD | PROFESSIONAL_AUDIT_MONTHLY_BUDGET_MICROS",
      perRun: "PROFESSIONAL_AUDIT_PER_RUN_BUDGET_USD | PROFESSIONAL_AUDIT_PER_RUN_BUDGET_MICROS",
      toolDaily: "PROFESSIONAL_AUDIT_TOOL_DAILY_BUDGET_USD",
    },
    providerBalanceEnv: {
      reserve: "VISIBILITY_PROVIDER_BALANCE_RESERVE_USD",
      alert: "VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_USD",
      sharedPending: "VISIBILITY_SHARED_PENDING_CAP_USD",
    },
    serpCacheTtlHours: PROFESSIONAL_SERP_CACHE_TTL_HOURS,
    serpCacheEnv: "PROFESSIONAL_AUDIT_SERP_CACHE_TTL_HOURS",
    firstRunGuardEnabled: professionalGoogleVisibilityFirstRunGuardEnabled(),
    firstRunGuardEnv: "PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD",
    moduleActivation: {
      google_visibility: {
        enabled: professionalAuditModulePaidEnabled("google_visibility"),
        envKey: professionalAuditModulePaidEnvName("google_visibility"),
      },
      ai_visibility: {
        enabled: professionalAuditModulePaidEnabled("ai_visibility"),
        envKey: professionalAuditModulePaidEnvName("ai_visibility"),
      },
    },
    providerPreflight,
  };
}