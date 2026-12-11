import { runLeadReadinessScan } from "@/lib/lead-readiness/run-scan";
import { readPageSpeedUsage, consumePageSpeedCheck } from "@/lib/pagespeed/daily-limit";
import { runPageSpeedInsights } from "@/lib/pagespeed/run-insights";
import { runSiteCheck } from "@/lib/site-check/run-scan";
import { runTrackingTagsScan } from "@/lib/tracking-tags/run-scan";
import type { ProfessionalAuditInput, ProfessionalAuditModuleId, ProfessionalModuleResult } from "./types";
import { getModuleDefinition } from "./module-registry";

export type PageSpeedModuleOptions = {
  strategies: Array<"mobile" | "desktop">;
};

function base(moduleId: ProfessionalAuditModuleId) {
  const def = getModuleDefinition(moduleId);
  return {
    moduleId,
    provider: def?.provider ?? "ADWRKS",
    checkedAt: new Date().toISOString(),
    limitations: [] as string[],
    payload: {} as Record<string, unknown>,
    costUsdActual: 0,
  };
}

export async function runTechnicalSeoLive(input: ProfessionalAuditInput): Promise<ProfessionalModuleResult> {
  const b = base("technical_seo");
  const locale = input.market.language;
  const report = await runSiteCheck(input.websiteUrl, locale);
  if ("ok" in report && report.ok === false) {
    return {
      ...b,
      status: "failed",
      dataSourceLabel: "live",
      summary: "סריקת SEO טכני נכשלה",
      limitations: ["לא בוצעה סריקה מלאה"],
      payload: { reason: report.reason, fetchReason: report.fetchReason },
      errorCode: report.reason,
    };
  }
  const pages = report.pages ?? [];
  const findings = report.findings ?? [];
  const scoreLabel = report.auditScore?.score ?? "לא זמין";
  return {
    ...b,
    status: "completed",
    dataSourceLabel: "live",
    summary: `נסרקו ${pages.length} עמודים · ציון ביקורת ${scoreLabel}`,
    limitations: [
      `עומק סריקה: עד ${pages.length} עמודים (מנוע Site Check ציבורי)`,
      "429 / חסימת אתר אינם מסווגים כקישור שבור",
    ],
    payload: {
      pagesScanned: pages.length,
      pageUrls: pages.map((p) => p.url),
      scannedPages: pages,
      seoPageRows: report.seoPageRows ?? [],
      pageStatuses: pages.map((p) => ({ url: p.url, status: p.status })),
      findings: findings.map((f) => ({
        pageUrl: f.pageUrl,
        observation: f.observation,
        recommendedStep: f.recommendedStep,
      })),
      auditScore: report.auditScore,
      siteKind: report.siteKind,
      metrics: report.metrics,
      topicSummaries: report.topicSummaries,
      partialNote: report.partialNote,
      partialScan: report.partialScan,
    },
  };
}

export async function runPageSpeedLive(
  input: ProfessionalAuditInput,
  options: PageSpeedModuleOptions,
): Promise<ProfessionalModuleResult> {
  const b = base("pagespeed");
  if (!process.env.PAGESPEED_API_KEY?.trim()) {
    return {
      ...b,
      status: "failed",
      dataSourceLabel: "unavailable",
      summary: "PageSpeed — מפתח API לא מוגדר",
      limitations: ["לא זמין בסביבה זו"],
      payload: { code: "missing_key" },
      errorCode: "missing_key",
    };
  }
  const usage = await readPageSpeedUsage();
  if (usage.remaining < options.strategies.length) {
    return {
      ...b,
      status: "failed",
      dataSourceLabel: "unavailable",
      summary: "מכסת PSI יומית אזלה",
      limitations: [`נותרו ${usage.remaining} הרצות PSI היום — לא עוקפים מכסה`],
      payload: { limit: usage.limit, remaining: usage.remaining },
      errorCode: "psi_daily_limit",
    };
  }

  const runs = [];
  for (const strategy of options.strategies) {
    const res = await runPageSpeedInsights(input.websiteUrl, strategy);
    if (!res.ok) {
      runs.push({ strategy, error: res.code });
      continue;
    }
    const consumed = await consumePageSpeedCheck();
    if (!consumed) {
      runs.push({ strategy, error: "psi_daily_limit" });
      break;
    }
    runs.push({
      strategy,
      scores: res.scores,
      finalUrl: res.finalUrl,
      checkedAt: res.checkedAt,
      fieldDataAvailable: res.fieldDataAvailable,
      labDataAvailable: res.labDataAvailable,
      performanceDisplay: res.scores.performance ?? "לא זמין",
    });
  }

  const anyOk = runs.some((r) => "scores" in r);
  return {
    ...b,
    status: anyOk ? (runs.some((r) => "error" in r) ? "partial" : "completed") : "failed",
    dataSourceLabel: "live",
    summary: anyOk ? `PSI · ${runs.length} אסטרטגיות` : "PSI נכשל",
    limitations: [
      "צריכת מכסת PSI הקיימת (לא תקציב visibility הציבורי)",
      "Field data מוצג רק כשנשלח מ-API",
    ],
    payload: { runs, usageAfter: await readPageSpeedUsage() },
  };
}

export async function runTrackingTagsLive(input: ProfessionalAuditInput): Promise<ProfessionalModuleResult> {
  const b = base("tracking_tags");
  const locale = input.market.language;
  const scan = await runTrackingTagsScan(input.websiteUrl);
  if (!scan.ok) {
    return {
      ...b,
      status: "failed",
      dataSourceLabel: "live",
      summary: "סריקת תגים נכשלה",
      limitations: locale === "he" ? [] : [],
      payload: { reason: scan.reason },
      errorCode: scan.reason,
    };
  }
  return {
    ...b,
    status: "completed",
    dataSourceLabel: "live",
    summary: `נבדקו ${scan.systems.length} מערכות · זוהו ${scan.summaryDetected} · חלקי ${scan.summaryPartial} · לא בסריקה ${scan.summaryNotInScan}`,
    limitations: locale === "he" ? scan.limitationsHe : scan.limitationsEn,
    payload: {
      systems: scan.systems,
      normalizedUrl: scan.normalizedUrl,
      finalUrl: scan.finalUrl,
      summaryChecked: scan.systems.length,
      summaryDetected: scan.summaryDetected,
      summaryPartial: scan.summaryPartial,
      summaryUnverified: scan.summaryUnverified,
      summaryNotInScan: scan.summaryNotInScan,
    },
  };
}

export async function runLeadReadinessLive(input: ProfessionalAuditInput): Promise<ProfessionalModuleResult> {
  const b = base("lead_readiness");
  const locale = input.market.language;
  const scan = await runLeadReadinessScan(input.websiteUrl);
  if (!scan.ok) {
    return {
      ...b,
      status: "failed",
      dataSourceLabel: "live",
      summary: "מוכנות לידים — סריקה נכשלה",
      limitations: [],
      payload: { reason: scan.reason },
      errorCode: scan.reason,
    };
  }
  return {
    ...b,
    status: "completed",
    dataSourceLabel: "live",
    summary: `ציון מוכנות: ${scan.readinessScore ?? "לא זמין"}`,
    limitations: locale === "he" ? scan.limitationsHe : scan.limitationsEn,
    payload: {
      readinessScore: scan.readinessScore,
      scoreConfidence: scan.scoreConfidence,
      siteKind: scan.siteKind,
      channels: scan.channels,
      positives: scan.positives,
      issues: scan.issues,
      recommendations: scan.recommendations,
      unverifiedChecks: scan.unverifiedChecks,
    },
  };
}

export function unavailablePaidModule(
  moduleId: "google_visibility" | "ai_visibility",
  reason: string,
): ProfessionalModuleResult {
  const b = base(moduleId);
  return {
    ...b,
    status: "blocked_by_budget",
    dataSourceLabel: "unavailable",
    summary: reason,
    limitations: ["אין קריאות DataForSEO/OpenAI בתשלום ב-Phase B2.1"],
    payload: { blocked: true },
    errorCode: "paid_provider_blocked",
  };
}