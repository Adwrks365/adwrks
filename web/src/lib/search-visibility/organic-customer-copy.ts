import type { BusinessVisibilityLocale } from "@/lib/business-visibility/types";
import type { SearchVisibilityReport } from "./types";

/** Shown on report + email under Google organic — no provider/API jargon. */
export function organicRankingDisclaimer(locale: BusinessVisibilityLocale): string {
  return locale === "en"
    ? "Results reflect when and where this check ran. Rankings can change by location, device, and time."
    : "התוצאות משקפות את מועד הבדיקה ואת מיקום החיפוש שנבחר. דירוגים עשויים להשתנות בהתאם למיקום, למכשיר ולמועד החיפוש.";
}

function formatCheckTime(iso: string, locale: BusinessVisibilityLocale): string {
  return new Date(iso).toLocaleString(locale === "en" ? "en-IL" : "he-IL", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Jerusalem",
  });
}

function deviceLabel(device: SearchVisibilityReport["device"], locale: BusinessVisibilityLocale): string {
  if (locale === "en") return device === "mobile" ? "mobile" : "desktop";
  return device === "mobile" ? "נייד" : "מחשב";
}

/** Organic results depth actually used in this run (per phrase). */
export function organicResultsCheckedPerPhrase(report: SearchVisibilityReport): number {
  const depths = report.rows.map((r) => r.organicDepthChecked).filter((d) => d > 0);
  if (depths.length === 0) return 20;
  return depths[0]!;
}

/** Customer-facing context under Google organic (site + email). */
export function buildOrganicCustomerContextNote(
  locale: BusinessVisibilityLocale,
  report: SearchVisibilityReport,
): string {
  const device = deviceLabel(report.device, locale);
  const when = formatCheckTime(report.checkedAt, locale);
  const perPhrase = organicResultsCheckedPerPhrase(report);
  const lead =
    locale === "en"
      ? `Searched from ${report.locationLabel} · ${report.languageLabel} · ${device} · ${when}. We checked ${perPhrase} organic results per phrase in this run.`
      : `חיפוש מ${report.locationLabel} · ${report.languageLabel} · ${device} · ${when}. בבדיקה זו נבדקו ${perPhrase} תוצאות אורגניות בפועל לכל ביטוי.`;
  return `${lead} ${organicRankingDisclaimer(locale)}`;
}

/** Substrings that must not appear in customer-facing report/email copy. */
export const FORBIDDEN_CUSTOMER_DIAGNOSTIC_TERMS = [
  "location_code",
  "from_web",
  "poisoned",
  "check_url",
  "gl=",
  "dataforseo",
  "resolve_poisoned",
  "resolve_goto",
  "provider_trace",
  "task_id",
] as const;

export function containsForbiddenCustomerDiagnostic(text: string): string | null {
  const lower = text.toLowerCase();
  for (const term of FORBIDDEN_CUSTOMER_DIAGNOSTIC_TERMS) {
    if (lower.includes(term)) return term;
  }
  return null;
}