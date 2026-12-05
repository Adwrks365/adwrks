import {
  businessMentionAliases,
  domainEvidenceSnippet,
  mentionEvidenceSnippet,
  textMentionsBusiness,
  textMentionsDomain,
} from "./mention-aliases";
import type { PlannedAiQuery } from "./build-ai-queries";
import type { BusinessProfile } from "./types";
import type { AiCitation } from "./types";
import { resolveSerpUrl } from "@/lib/search-visibility/goto-url";

export type MentionSignals = {
  businessMentioned: boolean;
  businessRecommended: boolean;
  officialSiteCited: boolean;
  verdictReason: string;
  mentionEvidence: string | null;
};

export function urlOnDomain(url: string, domain: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    const bare = domain.replace(/^www\./i, "").toLowerCase();
    return host === bare || host.endsWith(`.${bare}`);
  } catch {
    return false;
  }
}

function citationTarget(raw: string): string | null {
  const resolved = resolveSerpUrl(raw.replace(/[.,;]+$/, ""));
  return resolved.unresolved ? null : resolved.url;
}

function nameInText(text: string, businessName: string | null, domain: string): boolean {
  return textMentionsBusiness(text, businessMentionAliases(businessName, domain));
}

const FOREIGN_MARKET =
  /\b(?:California|United States|USA|UK|London|Europe|Eilat only|אילת בלבד)\b/i;

/** Answer dominated by other businesses or another market — not a verified positive for this profile. */
export function answerLooksLikeWrongMarket(text: string, expectedCountryLabel: string | null): boolean {
  if (FOREIGN_MARKET.test(text) && expectedCountryLabel && /ישראל|israel/i.test(expectedCountryLabel)) {
    return true;
  }
  return false;
}

const NEGATION_NEAR =
  /(?:לא\s+מומלץ|not\s+recommended|avoid|להימנע|אינו\s+מומלץ|לא\s+כדאי|don't\s+recommend)/i;

/** Listed, ranked, or explicitly recommended — not markdown styling alone. */
export function textRecommendsBusiness(text: string, businessName: string | null, domain: string): boolean {
  if (!nameInText(text, businessName, domain) && !textMentionsDomain(text, domain)) return false;
  const body = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  const aliases = businessMentionAliases(businessName, domain);
  for (const alias of aliases) {
    const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const patterns = [
      new RegExp(`(?:מומלצ|מומלצות|recommended|top\\s+pick|best\\s+choice)[^.!?\\n]{0,90}${esc}`, "i"),
      new RegExp(`${esc}[^.!?\\n]{0,90}(?:מומלצ|מומלצות|recommended|worth\\s+considering)`, "i"),
      new RegExp(`(?:^|\\n)\\s*\\d+\\.\\s*${esc}`, "i"),
    ];
    for (const re of patterns) {
      const m = re.exec(body);
      if (!m) continue;
      const window = body.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
      if (NEGATION_NEAR.test(window)) continue;
      return true;
    }
  }
  return false;
}

export function collectCitationsFromText(
  text: string,
  domain: string,
  apiCitations: AiCitation[],
): { citations: AiCitation[]; officialSiteCited: boolean } {
  const citations: AiCitation[] = [...apiCitations];
  const seen = new Set(citations.map((c) => c.url));
  let officialSiteCited = citations.some((c) => urlOnDomain(c.url, domain));
  const urlRe = /https?:\/\/[^\s)\]"']+/gi;
  for (const match of text.matchAll(/\[([^\]\n]{2,160})\]\((https?:\/\/[^)\s]+)\)/g)) {
    const url = citationTarget(match[2]!);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    if (urlOnDomain(url, domain)) officialSiteCited = true;
    citations.push({ title: match[1]!.trim(), url });
  }
  for (const match of text.matchAll(urlRe)) {
    const url = citationTarget(match[0]!);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      if (urlOnDomain(url, domain)) officialSiteCited = true;
      citations.push({ title: host || url, url });
    } catch {
      /* skip */
    }
  }
  return { citations, officialSiteCited };
}

export function classifyAnswerSignals(input: {
  text: string;
  domain: string;
  businessName: string | null;
  kind: PlannedAiQuery["kind"];
  locale: "he" | "en";
  officialSiteCited: boolean;
  apiCitations: AiCitation[];
  expectedCountryLabel?: string | null;
}): MentionSignals {
  const aliases = businessMentionAliases(input.businessName, input.domain);
  const nameMention = textMentionsBusiness(input.text, aliases);
  const domainMention = textMentionsDomain(input.text, input.domain);
  const wrongMarket = answerLooksLikeWrongMarket(input.text, input.expectedCountryLabel ?? null);
  let mentionEvidence = nameMention
    ? mentionEvidenceSnippet(input.text, aliases)
    : domainMention
      ? domainEvidenceSnippet(input.text, input.domain)
      : null;
  let mentioned = (nameMention || domainMention) && !wrongMarket;
  if (mentioned && !input.officialSiteCited && !mentionEvidence) {
    mentioned = false;
    mentionEvidence = null;
  }
  const recommended = textRecommendsBusiness(input.text, input.businessName, input.domain);
  const cited = input.officialSiteCited;
  const en = input.locale === "en";

  let verdictReason = en ? "Answer received; classification from text and sources." : "התקבלה תשובה; הסיווג מבוסס על הניסוח והמקורות.";
  if (input.kind === "brand_recognition") {
    if (cited && mentioned) {
      verdictReason = en
        ? "The official site was cited and the business was described."
        : "האתר הרשמי צוטט והעסק תואר בתשובה.";
    } else if (mentioned && !cited) {
      verdictReason = en
        ? "The business name appeared without a link to your site — not enough to confirm accuracy."
        : "שם העסק הופיע בלי קישור לאתר — לא מספיק לאימות מדויק.";
    } else if (!mentioned) {
      verdictReason = en ? "The model did not clearly identify this business." : "המודל לא זיהה בבירור את העסק.";
    }
  } else if (recommended && cited) {
    verdictReason = en ? "Recommended in the answer and your site was cited." : "העסק הומלץ בתשובה והאתר צוטט.";
  } else if (recommended) {
    verdictReason = en ? "Recommended or listed in the answer." : "העסק הומלץ או הופיע ברשימה בתשובה.";
  } else if (mentioned && cited) {
    verdictReason = en ? "Mentioned and official site cited." : "אזכור והאתר הרשמי צוטט.";
  } else if (mentioned) {
    verdictReason = en ? "Mentioned without citing your site." : "אזכור בלי ציטוט האתר.";
  } else if (cited) {
    verdictReason = en ? "Only your site was cited as a source." : "רק האתר שלכם צוטט כמקור.";
  } else {
    verdictReason = en
      ? "Other businesses or generic information dominated the answer."
      : "בתשובה הובלו עסקים אחרים או מידע כללי.";
  }

  return {
    businessMentioned: mentioned,
    businessRecommended: recommended,
    officialSiteCited: cited,
    verdictReason,
    mentionEvidence,
  };
}

const CONTRADICTION =
  /(?:לא\s+קשור|שונה\s+לחלוטין|unrelated|different\s+industry|not\s+the\s+same|אינו\s+אותו|wrong\s+business)/i;

/** Align brand answer with site profile; needs multiple signals and no contradiction. */
export function brandFactsAlignWithProfile(
  text: string,
  profile: Pick<BusinessProfile, "offerings" | "serviceAreas">,
): boolean | null {
  const lower = text.toLowerCase();
  if (lower.trim().length < 40) return null;
  if (CONTRADICTION.test(text)) return false;

  const serviceHits = profile.offerings.filter((o) => {
    const t = o.trim();
    if (t.length < 4) return false;
    const probe = t.toLowerCase().slice(0, Math.min(t.length, 16));
    return lower.includes(probe);
  });
  const areaHits = profile.serviceAreas.filter(
    (a) => a.length >= 3 && !/^(ישראל|israel|כל הארץ)$/i.test(a) && lower.includes(a.toLowerCase()),
  );

  const wrongAreas = profile.serviceAreas.filter((a) => {
    if (a.length < 4 || /ישראל|israel/i.test(a)) return false;
    const re = new RegExp(`(?:לא\\s+ב|not\\s+in)\\s*${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
    return re.test(text);
  });
  if (wrongAreas.length > 0) return false;

  if (profile.offerings.length > 0 && serviceHits.length === 0 && areaHits.length === 0) return false;
  if (serviceHits.length >= 2) return true;
  if (serviceHits.length >= 1 && areaHits.length >= 1) return true;
  if (serviceHits.length >= 1 && profile.serviceAreas.length === 0) return true;
  return null;
}