import type {
  AiBrandSummary,
  AiDiscoverySummary,
  AiQueryResult,
  BusinessProfile,
  BusinessVisibilityLocale,
  RichResultsFinding,
  SearchOpportunity,
  VisibilityRecommendation,
} from "./types";
import type { SearchVisibilityReport } from "@/lib/search-visibility/types";
import { aiAnswerTeaser } from "@/lib/display/strip-markdown";
import { brandFactsAlignWithProfile } from "./ai-answer-classify";
import { aiAnswerCountsTowardVerifiedVisibility } from "./ai-web-search-eligibility";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { buildVisibilityRecommendations } from "./report-summary";

export function countableDiscoveryRows(
  rows: readonly AiQueryResult[],
  brand?: { businessName: string | null; domain: string },
): AiQueryResult[] {
  const discovery = rows.filter((r) => r.kind !== "brand_recognition");
  return brand == null
    ? discovery
    : discovery.filter((r) => !discoveryQueryIncludesBrand(r.query, brand.businessName, brand.domain));
}

export function summarizeAiDiscovery(
  rows: AiQueryResult[],
  locale: BusinessVisibilityLocale,
  brand?: { businessName: string | null; domain: string },
): AiDiscoverySummary {
  const countable = countableDiscoveryRows(rows, brand);
  const answered = countable.filter((r) => aiAnswerCountsTowardVerifiedVisibility(r));
  const mentionCount = answered.filter((r) => r.businessMentioned === true).length;
  const siteCitedCount = answered.filter((r) => r.officialSiteCited === true).length;
  const total = answered.length;
  const unverifiedCount = countable.filter((r) => !aiAnswerCountsTowardVerifiedVisibility(r)).length;

  const headline =
    locale === "en"
      ? total === 0
        ? "The answers could not be verified in this check"
        : mentionCount > 0
          ? `The business was mentioned in ${mentionCount} of ${total} answers`
          : total === 1
            ? "The business was not mentioned in the answer we received"
            : total === 2
              ? "The business was not mentioned in either answer we received (this check only)"
              : `The business was not mentioned in the ${total} answers we received (this check only)`
      : total === 0
        ? "לא ניתן היה לאמת את התשובות בבדיקה הזו"
        : mentionCount > 0
          ? `העסק הוזכר ב־${mentionCount} מתוך ${total} תשובות`
          : total === 1
            ? "העסק לא הוזכר בתשובה שקיבלנו"
            : total === 2
              ? "העסק לא הוזכר בשתי התשובות שקיבלנו (בדיקה זו בלבד)"
              : `העסק לא הוזכר ב־${total} התשובות שקיבלנו (בדיקה זו בלבד)`;

  const parts: string[] = [];
  if (total > 0) {
    parts.push(
      locale === "en"
        ? siteCitedCount > 0
          ? `Your site was cited as a source in ${siteCitedCount} of ${total}.`
          : "Your site was not cited as a source."
        : siteCitedCount > 0
          ? `האתר צוטט כמקור ב־${siteCitedCount} מתוך ${total}.`
          : "האתר לא צוטט כמקור.",
    );
  }
  if (mentionCount === 0 && total > 0) {
    parts.push(
      locale === "en"
        ? "That does not prove the business never appears in AI answers elsewhere."
        : "זה לא אומר שהעסק לא מופיע בתשובות AI בהקשרים אחרים.",
    );
  }
  if (unverifiedCount > 0 && total > 0) {
    parts.push(
      locale === "en"
        ? `${unverifiedCount === 1 ? "One answer" : `${unverifiedCount} answers`} could not be verified.`
        : `${unverifiedCount === 1 ? "תשובה אחת" : `${unverifiedCount} תשובות`} לא ניתן היה לאמת.`,
    );
  }

  return {
    answersReceived: total,
    mentionCount,
    siteCitedCount,
    headline,
    detail: parts.join(" "),
  };
}

function ignorableCitationUrl(url: string, domain: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    if (/^(?:[a-z]+\.)?(google|googleusercontent)\.[a-z.]+$/i.test(host) || host === "maps.app.goo.gl") return true;
    const bare = domain.replace(/^www\./i, "").toLowerCase();
    return host === bare || host.endsWith(`.${bare}`);
  } catch {
    return false;
  }
}

export function detectNameConfusion(input: {
  locale: BusinessVisibilityLocale;
  domain: string;
  aiQueries: AiQueryResult[];
}): string | null {
  const discovery = input.aiQueries.filter((r) => r.kind !== "brand_recognition");
  for (const row of discovery) {
    if (row.verdict !== "competitor_cited" || row.businessMentioned) continue;
    const foreign = row.citations.find((c) => !ignorableCitationUrl(c.url, input.domain));
    if (foreign) {
      return input.locale === "en"
        ? `Another business appeared in a discovery answer for this market (${foreign.title}). We only flag this when it showed up in the checked query.`
        : `בתשובת גילוי בשוק שנבדק הופיע עסק אחר (${foreign.title}). מוצג רק כי הוא הופיע בפועל בבדיקה.`;
    }
  }
  return null;
}

/** An answer that only echoes the name it was given is not evidence that the model knows the business. */
export function brandAnswerIsWeak(
  brand: AiQueryResult,
  profile?: Pick<BusinessProfile, "offerings" | "serviceAreas">,
): boolean {
  if (!brand.businessMentioned) return true;
  if (brand.verdict === "unverified") return true;
  if (brand.webSearchCompleted !== true) return true;
  const s = brand.summary.trim();
  if (s.length < 40) return true;
  const q = brand.query.trim();
  if (q.length > 5 && s.includes(q.slice(0, Math.min(24, q.length)))) return true;
  if (brand.officialSiteCited !== true) return true;
  if (profile) {
    const facts = brandFactsAlignWithProfile(s, profile);
    if (facts === false) return true;
    if (facts === null && brand.officialSiteCited !== true) return true;
  }
  return false;
}

export function summarizeAiBrand(
  rows: AiQueryResult[],
  locale: BusinessVisibilityLocale,
  profile?: Pick<BusinessProfile, "offerings" | "serviceAreas">,
): AiBrandSummary {
  const brand = rows.find((r) => r.kind === "brand_recognition");
  const unverified = locale === "en" ? "Could not be verified" : "לא ניתן היה לאמת";
  if (!brand || brand.businessMentioned === null) {
    return {
      checked: false,
      recognized: null,
      accurateDescription: null,
      headline: unverified,
      detail: brand?.verdictReason ?? "",
    };
  }
  const weak = brandAnswerIsWeak(brand, profile);
  const facts = profile ? brandFactsAlignWithProfile(brand.summary, profile) : null;
  return {
    checked: true,
    recognized: weak ? null : brand.businessMentioned,
    accurateDescription: weak ? null : facts === false ? false : facts === true ? true : null,
    headline: weak
      ? unverified
      : locale === "en"
        ? "The model recognized the business by name"
        : "המודל זיהה את העסק לפי השם",
    detail: [aiAnswerTeaser(brand.summary, 2), brand.verdictReason].filter(Boolean).join(" "),
  };
}

export function buildOpportunities(input: {
  locale: BusinessVisibilityLocale;
  profile: Pick<BusinessProfile, "offerings"> & Partial<Pick<BusinessProfile, "homeUrl" | "serviceAreas">>;
  ai: AiDiscoverySummary;
  google: SearchVisibilityReport | null;
  rich: RichResultsFinding[];
  discoveryRows?: AiQueryResult[];
}): SearchOpportunity[] {
  return buildRecommendations(input).map((rec) => ({
    headline: rec.title,
    customerIntent: "",
    pageOrGap: rec.action,
    evidence: rec.saw,
    pageUrl: rec.pageUrl,
  }));
}

export function buildRecommendations(input: {
  locale: BusinessVisibilityLocale;
  profile: Pick<BusinessProfile, "offerings"> & Partial<Pick<BusinessProfile, "homeUrl" | "serviceAreas">>;
  google: SearchVisibilityReport | null;
  rich: RichResultsFinding[];
  discoveryRows?: AiQueryResult[];
  scannedPages?: readonly import("@/lib/site-check/findings").AnalyzablePage[];
}): VisibilityRecommendation[] {
  return buildVisibilityRecommendations({
    locale: input.locale,
    homeUrl: input.profile.homeUrl ?? "",
    services: input.profile.offerings,
    area: input.profile.serviceAreas?.[0] ?? null,
    googleRows: input.google?.rows ?? null,
    googleMeta: input.google
      ? {
          locationLabel: input.google.locationLabel,
          languageLabel: input.google.languageLabel,
          device: input.google.device,
          checkedAt: input.google.checkedAt,
        }
      : null,
    discoveryRows: input.discoveryRows ?? [],
    rich: input.rich,
    scannedPages: input.scannedPages,
  }).slice(0, 3);
}
