import type { BusinessVisibilityLocale } from "@/lib/business-visibility/types";
import type { SearchVisibilityReport, VisibilityRow } from "./types";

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

/** Depth used for one phrase; null when the run did not record a count (do not guess). */
export function organicResultsCheckedForRow(row: VisibilityRow): number | null {
  return row.organicDepthChecked > 0 ? row.organicDepthChecked : null;
}

function positiveDepths(report: SearchVisibilityReport): number[] {
  const set = new Set<number>();
  for (const row of report.rows) {
    const d = organicResultsCheckedForRow(row);
    if (d != null) set.add(d);
  }
  return [...set].sort((a, b) => a - b);
}

function reportDepthSummary(locale: BusinessVisibilityLocale, report: SearchVisibilityReport): string | null {
  const depths = positiveDepths(report);
  if (depths.length === 0) return null;
  if (depths.length === 1) {
    const n = depths[0]!;
    return locale === "en"
      ? `We checked ${n} organic results per phrase in this run.`
      : `בבדיקה זו נבדקו ${n} תוצאות אורגניות בפועל לכל ביטוי.`;
  }
  const min = depths[0]!;
  const max = depths[depths.length - 1]!;
  return locale === "en"
    ? `The number of organic results checked varied by phrase (${min}–${max} in this run). See each phrase for its count.`
    : `מספר התוצאות האורגניות שנבדקו השתנה בין ביטויים (${min}–${max} בבדיקה זו). לכל ביטוי מוצג המספר המדויק.`;
}

/** @deprecated Prefer organicResultsCheckedForRow per row; report-level single number only when uniform. */
export function organicResultsCheckedPerPhrase(report: SearchVisibilityReport): number | null {
  const depths = positiveDepths(report);
  if (depths.length !== 1) return null;
  return depths[0]!;
}

/** Customer-facing context under Google organic (site + email). */
export function buildOrganicCustomerContextNote(
  locale: BusinessVisibilityLocale,
  report: SearchVisibilityReport,
): string {
  const device = deviceLabel(report.device, locale);
  const when = formatCheckTime(report.checkedAt, locale);
  const lead =
    locale === "en"
      ? `Searched from ${report.locationLabel} · ${report.languageLabel} · ${device} · ${when}.`
      : `חיפוש מ${report.locationLabel} · ${report.languageLabel} · ${device} · ${when}.`;
  const depthPart = reportDepthSummary(locale, report);
  const body = depthPart ? `${lead} ${depthPart}` : lead;
  return `${body} ${organicRankingDisclaimer(locale)}`;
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