import type { BusinessVisibilityLocale } from "./types";

/** Successful API call but no authority row/metrics for this domain — not a parse error. */
export function domainAuthorityNoDataForDomainNote(locale: BusinessVisibilityLocale): string {
  return locale === "en"
    ? "No site authority data was returned for this domain in this check."
    : "לא התקבלו נתוני סמכות לאתר עבור הדומיין בבדיקה זו.";
}

export function referringDomainsNofollowLabel(locale: BusinessVisibilityLocale): string {
  return locale === "en"
    ? "Referring domains with at least one nofollow link"
    : "דומיינים עם קישור Nofollow אחד לפחות";
}

export function backlinkSampleRowLabel(
  locale: BusinessVisibilityLocale,
  dofollow: boolean,
  provider: "mock" | "dataforseo" | "unavailable" | undefined,
): string {
  const kind = dofollow ? "Dofollow" : "Nofollow";
  if (provider === "mock") {
    return locale === "en" ? `${kind} (demo sample — not verified)` : `${kind} (דוגמת דמו — לא מאומת)`;
  }
  return locale === "en" ? `${kind} (provider sample)` : `${kind} (מדגם מהספק)`;
}

export function domainAuthorityExtendedMetricsEnabled(): boolean {
  return (process.env.BUSINESS_VISIBILITY_BACKLINKS_SAMPLES ?? "false").trim().toLowerCase() === "true";
}

export function backlinkSamplesHeading(locale: BusinessVisibilityLocale, provider: "mock" | "dataforseo" | "unavailable" | undefined): string {
  if (provider === "mock") {
    return locale === "en" ? "Sample inbound links (demo)" : "דוגמאות קישורים נכנסים (דמו)";
  }
  return locale === "en" ? "Sample inbound links" : "דוגמאות קישורים נכנסים";
}