import type { AiQueryResult } from "./types";
import type { VisibilityRow } from "@/lib/search-visibility/types";

export type ChannelScore = {
  found: number;
  total: number;
  label: string;
};

export function scoreGoogleOrganic(rows: VisibilityRow[], locale: "he" | "en"): ChannelScore {
  const usable = rows.filter((r) => !r.partialError);
  const found = usable.filter((r) => r.organicPosition != null).length;
  return {
    found,
    total: usable.length,
    label:
      locale === "en"
        ? `Found in ${found} of ${usable.length || rows.length} phrases checked`
        : `נמצא ב־${found} מתוך ${usable.length || rows.length} ביטויים שנבדקו`,
  };
}

export function scoreGoogleAi(rows: VisibilityRow[], locale: "he" | "en"): ChannelScore {
  const usable = rows.filter((r) => !r.partialError);
  const cited = usable.filter((r) => r.aiStatus === "shown_site_cited").length;
  return {
    found: cited,
    total: usable.length,
    label:
      locale === "en"
        ? `Site cited in ${cited} of ${usable.length || rows.length} AI overviews checked`
        : `האתר צוטט ב־${cited} מתוך ${usable.length || rows.length} סקירות AI שנבדקו`,
  };
}

export function scoreOpenAiDiscovery(rows: AiQueryResult[], locale: "he" | "en"): ChannelScore {
  const discovery = rows.filter((r) => r.kind !== "brand_recognition");
  const answered = discovery.filter((r) => r.businessMentioned !== null && !r.rawError);
  const mentioned = answered.filter((r) => r.businessMentioned === true).length;
  return {
    found: mentioned,
    total: answered.length,
    label:
      locale === "en"
        ? `Business mentioned in ${mentioned} of ${answered.length} OpenAI discovery answers`
        : `העסק הוזכר ב־${mentioned} מתוך ${answered.length} תשובות OpenAI שנבדקו`,
  };
}