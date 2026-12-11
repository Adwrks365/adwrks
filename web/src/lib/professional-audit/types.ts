/** Phase B2 — internal professional audit (admin only). */

export type ProfessionalAuditModuleId =
  | "technical_seo"
  | "pagespeed"
  | "google_visibility"
  | "ai_visibility"
  | "tracking_tags"
  | "lead_readiness";

export type ProfessionalModuleRunStatus =
  | "queued"
  | "running"
  | "completed"
  | "partial"
  | "failed"
  | "skipped"
  | "cancelled"
  | "blocked_by_budget";

export type ProfessionalModuleAvailability =
  | "available"
  | "mock_only"
  | "blocked_provider"
  | "provider_config_missing"
  | "blocked_budget"
  | "coming_soon";

export type ProfessionalAuditMarket = {
  countryCode: string;
  language: "he" | "en";
};

import type { GoogleVisibilitySettings } from "./google-visibility-config";

export type ProfessionalAuditInput = {
  websiteUrl: string;
  businessName?: string;
  vertical?: string;
  locationLabel?: string;
  market: ProfessionalAuditMarket;
  leadId?: string;
  moduleIds: ProfessionalAuditModuleId[];
  googleVisibility?: Partial<GoogleVisibilitySettings> & { approvedKeywords?: string[] };
};

export type ProfessionalModuleEstimate = {
  moduleId: ProfessionalAuditModuleId;
  provider: string;
  operationsEstimate: number;
  costUsdMin: number;
  costUsdTypical: number;
  costUsdMax: number;
  cacheEligible: boolean;
  availability: ProfessionalModuleAvailability;
  note?: string;
};

export type ProfessionalAuditEstimate = {
  modules: ProfessionalModuleEstimate[];
  totalUsdTypical: number;
  totalUsdMax: number;
  dailyBudgetUsdRemaining: number;
  monthlyBudgetUsdRemaining: number;
  perRunCapUsd: number;
  requiresExplicitApproval: boolean;
  paidProvidersReady: boolean;
  /** Selected modules incur no paid API charges (estimate). */
  allModulesFreeOfApiCost: boolean;
  selectedModuleCount: number;
};

export type ProfessionalModuleResult = {
  moduleId: ProfessionalAuditModuleId;
  status: ProfessionalModuleRunStatus;
  provider: string;
  dataSourceLabel: string;
  checkedAt: string;
  summary: string;
  limitations: string[];
  payload: Record<string, unknown>;
  costUsdActual?: number;
  errorCode?: string;
};

export type ProfessionalAuditReport = {
  schemaVersion: "b2.0" | "b2.1";
  checkId: string;
  input: ProfessionalAuditInput;
  overallStatus: ProfessionalModuleRunStatus;
  modules: ProfessionalModuleResult[];
  executiveSummary: string;
  findings: string[];
  recommendations: string[];
  costEstimateUsd: number;
  costActualUsd?: number;
  isMockData: boolean;
};