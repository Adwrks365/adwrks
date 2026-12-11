import type { ClientSafeReport } from "./client-report-model";
import { buildClientSafeReport } from "./client-report-model";
import type { ProfessionalModuleResult } from "./types";

/** Non-production visual QA only — never enabled on Vercel production. */
export const QA_PUBLIC_REPORT_FIXTURE_TOKEN = "qa-visual-fixture-not-for-production";

/** Local/CI visual QA only — never on live Vercel Production deployment. */
export function isQaPublicReportFixtureEnabled(): boolean {
  if (process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production") return false;
  return process.env.PROFESSIONAL_AUDIT_QA_FIXTURE?.trim() === "1";
}

export function isQaPublicReportFixtureToken(token: string): boolean {
  return isQaPublicReportFixtureEnabled() && token === QA_PUBLIC_REPORT_FIXTURE_TOKEN;
}

export function buildQaPublicReportFixture(): ClientSafeReport {
  const modules: ProfessionalModuleResult[] = [
    {
      moduleId: "technical_seo",
      status: "completed",
      provider: "ADWRKS",
      dataSourceLabel: "live",
      checkedAt: "2026-12-11T08:00:00.000Z",
      summary: "QA fixture",
      limitations: ["מדגם מוגבל — לא כל האתר נסרק."],
      payload: {
        auditScore: { score: 88 },
        pagesScanned: 5,
        findings: [{ pageUrl: "https://example.co.il/", observation: "תיאור מטא קצר", recommendedStep: "להרחיב" }],
      },
    },
    {
      moduleId: "pagespeed",
      status: "partial",
      provider: "Google PSI",
      dataSourceLabel: "live",
      checkedAt: "2026-12-11T08:00:00.000Z",
      summary: "QA",
      limitations: [],
      payload: {
        runs: [
          { strategy: "desktop", scores: { performance: 92, accessibility: 94, bestPractices: 100, seo: 100 } },
          { strategy: "mobile", scores: { performance: null, accessibility: 91, bestPractices: 100, seo: 100 } },
        ],
      },
    },
    {
      moduleId: "tracking_tags",
      status: "completed",
      provider: "ADWRKS",
      dataSourceLabel: "live",
      checkedAt: "2026-12-11T08:00:00.000Z",
      summary: "QA",
      limitations: [],
      payload: {
        systems: [
          { id: "ga4", status: "partial", publicId: "G-XXXX", evidence: [], meaningHe: "GA4" },
          { id: "gtm", status: "detected", publicId: "GTM-XXXX", evidence: [], meaningHe: "GTM" },
        ],
      },
    },
    {
      moduleId: "lead_readiness",
      status: "completed",
      provider: "ADWRKS",
      dataSourceLabel: "live",
      checkedAt: "2026-12-11T08:00:00.000Z",
      summary: "QA",
      limitations: [],
      payload: { readinessScore: 78, channels: ["tel", "form", "whatsapp"] },
    },
  ];

  return buildClientSafeReport({
    businessName: "דוגמה בע״מ (QA)",
    websiteUrl: "https://example.co.il/",
    createdAt: "2026-12-11T08:00:00.000Z",
    finishedAt: "2026-12-11T08:05:00.000Z",
    reportLanguage: "he",
    modules,
  });
}