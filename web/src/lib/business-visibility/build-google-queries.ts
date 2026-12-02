import type { SiteCheckReport } from "@/lib/site-check/types";
import type { BusinessProfile, BusinessVisibilityLocale } from "./types";

/** 2–3 phrases from service + activity area (site suggestions first). */
export function buildGoogleVisibilityQueries(
  profile: BusinessProfile,
  siteReport: SiteCheckReport,
  locale: BusinessVisibilityLocale,
): string[] {
  const fromScan = siteReport.suggestedSearchPhrases.map((p) => p.text.trim()).filter(Boolean);
  if (fromScan.length >= 2) return fromScan.slice(0, 3);

  const offering = profile.offerings[0]?.trim();
  const area = profile.serviceAreas[0]?.trim();
  const market = profile.targetMarket.countryLabel;

  const fallback: string[] = [];
  if (offering && area) {
    fallback.push(
      locale === "en"
        ? `${offering} ${area}`
        : `${offering} ${area}`,
    );
  } else if (offering) {
    fallback.push(
      locale === "en" ? `${offering} ${market}` : `${offering} ב${market}`,
    );
  }
  if (profile.offerings[1]) {
    const second = profile.offerings[1]!.trim();
    if (area) {
      fallback.push(locale === "en" ? `${second} ${area}` : `${second} ${area}`);
    } else {
      fallback.push(second);
    }
  }
  if (fallback.length < 2 && offering) {
    fallback.push(
      locale === "en"
        ? `compare ${offering} providers ${area ?? market}`
        : `השוואת ספקי ${offering} ${area ?? market}`,
    );
  }

  return [...new Set(fallback)].slice(0, 3);
}