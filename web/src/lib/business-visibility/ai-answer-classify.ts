import { businessMentionAliases, textMentionsBusiness } from "./mention-aliases";
import type { PlannedAiQuery } from "./build-ai-queries";
import type { BusinessProfile } from "./types";
import type { AiCitation } from "./types";
import { resolveSerpUrl } from "@/lib/search-visibility/goto-url";

export type MentionSignals = {
  businessMentioned: boolean;
  businessRecommended: boolean;
  officialSiteCited: boolean;
  verdictReason: string;
};

function domainInText(text: string, domain: string): boolean {
  const bare = domain.replace(/^www\./, "");
  return new RegExp(bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(text);
}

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

/** Listed, ranked, or explicitly recommended — stronger than a passing mention. */
export function textRecommendsBusiness(text: string, businessName: string | null, domain: string): boolean {
  if (!nameInText(text, businessName, domain) && !domainInText(text, domain)) return false;
  const aliases = businessMentionAliases(businessName, domain);
  for (const alias of aliases) {
    const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?:מומלצ|recommended|top\\s+pick|best\\s+choice|highly\\s+rated)[\\s\\S]{0,120}${esc}`, "i").test(text)) {
      return true;
    }
    if (new RegExp(`${esc}[\\s\\S]{0,80}(?:מומלצ|recommended|worth\\s+considering)`, "i").test(text)) {
      return true;
    }
    if (new RegExp(`\\*\\*\\s*${esc}\\s*\\*\\*`, "i").test(text)) return true;
  }
  return /\n\s*1\.[\s\S]*?(?:מומלצ|recommended)/i.test(text) && nameInText(text, businessName, domain);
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
}): MentionSignals {
  const mentioned = domainInText(input.text, input.domain) || nameInText(input.text, input.businessName, input.domain);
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
  };
}

/** Compare free-text brand answer to services and area inferred from the site. */
export function brandFactsAlignWithProfile(text: string, profile: Pick<BusinessProfile, "offerings" | "serviceAreas">): boolean | null {
  const lower = text.toLowerCase();
  if (lower.trim().length < 30) return null;
  const serviceHits = profile.offerings.filter((o) => {
    const t = o.trim();
    return t.length >= 4 && lower.includes(t.toLowerCase().slice(0, Math.min(t.length, 12)));
  }).length;
  const areaHits = profile.serviceAreas.filter((a) => a.length >= 3 && lower.includes(a.toLowerCase())).length;
  if (profile.offerings.length > 0 && serviceHits === 0 && areaHits === 0) return false;
  if (serviceHits >= 1 || areaHits >= 1) return true;
  return null;
}