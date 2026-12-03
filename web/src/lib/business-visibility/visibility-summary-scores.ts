import type { AiQueryResult } from "./types";
import type { VisibilityRow } from "@/lib/search-visibility/types";
import { aiAnswerCountsTowardVerifiedVisibility } from "./ai-web-search-eligibility";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { organicRowState } from "@/lib/search-visibility/organic-row-label";

export type ChannelScore = {
  found: number;
  total: number;
  label: string;
  /** Answers that linked the official site (OpenAI only). */
  cited?: number;
};

export function scoreGoogleOrganic(rows: VisibilityRow[], locale: "he" | "en"): ChannelScore {
  const usable = rows.filter((r) => {
    const s = organicRowState(r);
    return s === "found" || s === "not_found";
  });
  const found = usable.filter((r) => r.organicPosition != null).length;
  return {
    found,
    total: usable.length,
    label:
      locale === "en"
        ? usable.length === 0
          ? "No usable Google results in this check"
          : `Found in ${found} of ${usable.length} phrases checked`
        : usable.length === 0
          ? "לא התקבלו תוצאות גוגל שימושיות בבדיקה"
          : `נמצא ב־${found} מתוך ${usable.length} ביטויים שנבדקו`,
  };
}

function googleAiOverviewWasShown(status: VisibilityRow["aiStatus"]): boolean {
  return status === "shown_site_cited" || status === "shown_site_not_cited";
}

export function scoreGoogleAi(rows: VisibilityRow[], locale: "he" | "en"): ChannelScore {
  const answered = rows.filter((r) => !r.partialError);
  const withOverview = answered.filter((r) => googleAiOverviewWasShown(r.aiStatus));
  const cited = withOverview.filter((r) => r.aiStatus === "shown_site_cited").length;
  return {
    found: cited,
    total: withOverview.length,
    label:
      locale === "en"
        ? withOverview.length === 0
          ? answered.length === 0
            ? "No Google AI overview data in this check"
            : "No AI overviews were shown for the phrases checked"
          : `Site cited in ${cited} of ${withOverview.length} AI overviews that appeared`
        : withOverview.length === 0
          ? answered.length === 0
            ? "לא התקבלו נתוני סקירת AI של גוגל בבדיקה"
            : "לא הוצגה סקירת AI לביטויים שנבדקו"
          : `האתר צוטט ב־${cited} מתוך ${withOverview.length} סקירות שהוצגו`,
  };
}

export function scoreOpenAiDiscovery(
  rows: AiQueryResult[],
  locale: "he" | "en",
  brand?: { businessName: string | null; domain: string },
): ChannelScore {
  const discovery = rows.filter((r) => r.kind !== "brand_recognition");
  const countable =
    brand == null
      ? discovery
      : discovery.filter((r) => !discoveryQueryIncludesBrand(r.query, brand.businessName, brand.domain));
  const answered = countable.filter((r) => aiAnswerCountsTowardVerifiedVisibility(r));
  const mentioned = answered.filter((r) => r.businessMentioned === true).length;
  const cited = answered.filter((r) => r.officialSiteCited === true).length;
  return {
    found: mentioned,
    total: answered.length,
    cited,
    label:
      locale === "en"
        ? `Business mentioned in ${mentioned} of ${answered.length} OpenAI discovery answers`
        : `העסק הוזכר ב־${mentioned} מתוך ${answered.length} תשובות OpenAI שנבדקו`,
  };
}