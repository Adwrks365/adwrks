import type { ProfessionalAuditInput, ProfessionalModuleResult, ProfessionalAuditModuleId } from "./types";
import { getModuleDefinition } from "./module-registry";

function baseResult(
  moduleId: ProfessionalAuditModuleId,
  input: ProfessionalAuditInput,
): Omit<ProfessionalModuleResult, "status" | "summary" | "payload" | "limitations"> {
  const def = getModuleDefinition(moduleId);
  return {
    moduleId,
    provider: def?.provider ?? "ADWRKS",
    dataSourceLabel: "mock-fixture-b2",
    checkedAt: new Date().toISOString(),
  };
}

export async function runMockModule(
  moduleId: ProfessionalAuditModuleId,
  input: ProfessionalAuditInput,
): Promise<ProfessionalModuleResult> {
  const b = baseResult(moduleId, input);
  const url = input.websiteUrl;
  switch (moduleId) {
    case "technical_seo":
      return {
        ...b,
        status: "completed",
        summary: "דוגמת סריקה טכנית (mock) — לא נתוני Production.",
        limitations: ["תוצאה מסומנת mock", "עומק סריקה מוגבל בבדיקה חינמית"],
        payload: {
          pagesSampled: 3,
          statusCodes: { "200": 3 },
          findings: [{ code: "meta_description_missing", severity: "medium", page: url }],
        },
      };
    case "pagespeed":
      return {
        ...b,
        status: "completed",
        summary: "דוגמת PSI (mock).",
        limitations: ["לא Lighthouse חי ב-Phase B2"],
        payload: { strategy: "mobile", performanceScore: null, note: "mock_no_score" },
      };
    case "google_visibility":
      return {
        ...b,
        status: "blocked_by_budget",
        summary: "DataForSEO אינו זמין — חשבון לא נטען.",
        limitations: ["אין קריאת SERP בתשלום"],
        payload: { blocked: true, reason: "provider_not_funded" },
      };
    case "ai_visibility":
      return {
        ...b,
        status: "skipped",
        summary: "דגימת AI לא בוצעה — ספק בתשלום כבוי.",
        limitations: ["אין דירוג ChatGPT מדויק"],
        payload: { queriesPlanned: 4, queriesRun: 0 },
      };
    case "tracking_tags":
      return {
        ...b,
        status: "completed",
        summary: "דוגמת תגים (mock).",
        limitations: ["זיהוי בלבד — לא אימות המרות"],
        payload: {
          tags: [
            { id: "ga4", state: "detected" },
            { id: "gtm", state: "partial" },
          ],
        },
      };
    case "lead_readiness":
      return {
        ...b,
        status: "completed",
        summary: "דוגמת מוכנות לידים (mock).",
        limitations: ["ללא שליחת טפסים"],
        payload: { forms: 1, telLinks: 1, whatsapp: false, contactPath: "/contact" },
      };
    default:
      return {
        ...b,
        status: "failed",
        summary: "מודול לא נתמך",
        limitations: [],
        payload: {},
        errorCode: "unknown_module",
      };
  }
}