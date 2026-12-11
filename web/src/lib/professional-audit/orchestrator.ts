import { buildProfessionalAuditEstimate } from "./cost-estimate";
import { moduleAvailability } from "./module-registry";
import { runMockModule } from "./mock-runners";
import { normalizeProfessionalAuditUrl, assertProfessionalAuditUrlPublic } from "./url-guard";
import { professionalAuditMockMode } from "./budget-config";
import { violationsForGoogleVisibilityActivation } from "./google-visibility-activation-guard";
import { normalizeGoogleVisibilitySettings, GOOGLE_VISIBILITY_MAX_PHRASES } from "./google-visibility-config";
import type {
  ProfessionalAuditInput,
  ProfessionalAuditReport,
  ProfessionalAuditModuleId,
  ProfessionalModuleRunStatus,
} from "./types";

export type RunProfessionalAuditOptions = {
  checkId: string;
  approvedToExecute: boolean;
};

function overallStatus(moduleStatuses: ProfessionalModuleRunStatus[]): ProfessionalModuleRunStatus {
  if (moduleStatuses.every((s) => s === "completed")) return "completed";
  if (moduleStatuses.some((s) => s === "completed" || s === "partial")) return "partial";
  if (moduleStatuses.every((s) => s === "blocked_by_budget" || s === "skipped")) return "failed";
  return "partial";
}

export async function validateProfessionalAuditInput(
  raw: Partial<ProfessionalAuditInput>,
): Promise<{ ok: true; input: ProfessionalAuditInput } | { ok: false; code: string }> {
  const websiteUrl = raw.websiteUrl?.trim();
  if (!websiteUrl) return { ok: false, code: "missing_url" };
  const urlNorm = normalizeProfessionalAuditUrl(websiteUrl);
  if (!urlNorm.ok) return { ok: false, code: urlNorm.code };
  const pub = await assertProfessionalAuditUrlPublic(urlNorm.hostname);
  if (!pub.ok) return { ok: false, code: pub.code };

  const moduleIds = (raw.moduleIds ?? []).filter(Boolean) as ProfessionalAuditModuleId[];
  if (moduleIds.length === 0) return { ok: false, code: "no_modules" };

  const market = raw.market ?? { countryCode: "IL", language: "he" as const };
  const marketNorm = {
    countryCode: market.countryCode?.trim().slice(0, 2).toUpperCase() || "IL",
    language: market.language === "en" ? "en" : "he",
  } as const;

  const googleVisibility =
    moduleIds.includes("google_visibility")
      ? normalizeGoogleVisibilitySettings({
          ...(raw.googleVisibility ?? {}),
          approvedKeywords: raw.googleVisibility?.approvedKeywords ?? [],
          market: marketNorm,
          locationLabelFromForm: raw.locationLabel?.trim(),
        })
      : undefined;

  if (moduleIds.includes("google_visibility")) {
    if (!googleVisibility?.approvedKeywords.length) {
      return { ok: false, code: "google_visibility_keywords_required" };
    }
    if (googleVisibility.approvedKeywords.length > GOOGLE_VISIBILITY_MAX_PHRASES) {
      return { ok: false, code: "google_visibility_too_many_keywords" };
    }
    const activationViolations = violationsForGoogleVisibilityActivation(googleVisibility);
    if (activationViolations.length > 0) {
      return { ok: false, code: "google_visibility_activation_limits" };
    }
  }

  return {
    ok: true,
    input: {
      websiteUrl: urlNorm.normalizedUrl,
      businessName: raw.businessName?.trim() || undefined,
      vertical: raw.vertical?.trim() || undefined,
      locationLabel: raw.locationLabel?.trim() || undefined,
      market: marketNorm,
      leadId: raw.leadId?.trim() || undefined,
      moduleIds: [...new Set(moduleIds)],
      googleVisibility,
    },
  };
}

export async function runProfessionalAudit(
  input: ProfessionalAuditInput,
  options: RunProfessionalAuditOptions,
): Promise<ProfessionalAuditReport> {
  if (!options.approvedToExecute) {
    throw new Error("execution_not_approved");
  }

  const estimate = buildProfessionalAuditEstimate(input.moduleIds);
  if (estimate.totalUsdMax > estimate.perRunCapUsd && estimate.paidProvidersReady) {
    throw new Error("estimate_exceeds_per_run_cap");
  }

  const modules = [];
  for (const moduleId of input.moduleIds) {
    const availability = moduleAvailability(moduleId);
    if (availability === "blocked_provider" || availability === "blocked_budget") {
      modules.push(await runMockModule(moduleId, input));
      continue;
    }
    if (professionalAuditMockMode() || availability === "mock_only") {
      modules.push(await runMockModule(moduleId, input));
      continue;
    }
    modules.push(await runMockModule(moduleId, input));
  }

  const statuses = modules.map((m) => m.status);
  const findings = modules.flatMap((m) =>
    m.status === "completed" ? [`${m.moduleId}: ${m.summary}`] : [],
  );
  return {
    schemaVersion: "b2.0",
    checkId: options.checkId,
    input,
    overallStatus: overallStatus(statuses),
    modules,
    executiveSummary:
      "סיכום מנהלים — Phase B2 (mock/מנועים חינמיים בלבד עד אישור תקציב וספקים).",
    findings,
    recommendations: findings.length
      ? ["להמשיך לבדיקה מקצועית מלאה לאחר טעינת DataForSEO ואישור תקציב."]
      : ["לא נוצרו ממצאים — בדוק זמינות מודולים."],
    costEstimateUsd: estimate.totalUsdTypical,
    isMockData: professionalAuditMockMode(),
  };
}