import {
  businessMentionAliases,
  domainEvidenceSnippet,
  mentionEvidenceSnippet,
  mentionRegex,
  textMentionsBusiness,
  textMentionsDomain,
} from "./mention-aliases";
import type { PlannedAiQuery } from "./build-ai-queries";
import type { BusinessProfile } from "./types";
import type { AiCitation } from "./types";
import { otherBusinessNamesInAnswer } from "./format-ai-evidence";
import { resolveSerpUrl } from "@/lib/search-visibility/goto-url";

export type MentionSignals = {
  businessMentioned: boolean;
  businessListed: boolean;
  businessRecommended: boolean;
  officialSiteCited: boolean;
  verdictReason: string;
  mentionEvidence: string | null;
};

/** Numbered or bulleted list includes the business — without an explicit recommendation phrase. */
export function textListsBusiness(text: string, businessName: string | null, domain: string): boolean {
  if (!nameInText(text, businessName, domain) && !textMentionsDomain(text, domain)) return false;
  if (textRecommendsBusiness(text, businessName, domain)) return false;
  const body = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  const aliases = businessMentionAliases(businessName, domain);
  for (const alias of aliases) {
    const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?:^|\\n)\\s*(?:\\d+[.)]|[-*•])\\s+[^\\n]{0,120}${esc}`, "im").test(body)) return true;
    const re = mentionRegex(alias);
    const colonSegment = body.split(/[:：]/).pop() ?? "";
    if (colonSegment.includes(",") || /\s+ו[-–]?\s*/.test(colonSegment)) {
      const chunks = colonSegment.split(/\s+ו[-–]?\s*|,\s*/);
      if (chunks.length >= 2 && chunks.some((chunk) => re.test(chunk))) return true;
    }
  }
  return false;
}

function formatOtherBusinessesNote(others: string[], en: boolean): string {
  if (!others.length) return "";
  const sample = others.slice(0, 3).join(en ? ", " : "، ");
  return en ? ` Other businesses mentioned: ${sample}.` : ` הופיעו עסקים אחרים: ${sample}.`;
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
    const rec =
      "(?:מומלץ|מומלצות|recommended|worth\\s+considering|top\\s+pick|best\\s+choice)";
    const patterns = [
      new RegExp(`${rec}[^\\n]{0,90}${esc}`, "i"),
      new RegExp(`${esc}[^\\n]{0,120}${rec}`, "i"),
      new RegExp(`(?:^|\\n)\\s*\\d+[.)]\\s*[^\\n]*${esc}[^\\n]*${rec}`, "i"),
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
  const recommended = textRecommendsBusiness(input.text, input.businessName, input.domain);
  const otherBusinesses = otherBusinessNamesInAnswer(input.text, input.businessName, input.domain);
  let listed = textListsBusiness(input.text, input.businessName, input.domain);
  if (
    !listed &&
    !recommended &&
    input.kind !== "brand_recognition" &&
    nameMention &&
    otherBusinesses.length > 0
  ) {
    listed = true;
  }
  if (
    input.kind !== "brand_recognition" &&
    (listed || recommended) &&
    (nameMention || domainMention) &&
    !wrongMarket
  ) {
    mentioned = true;
    if (!mentionEvidence && nameMention) {
      mentionEvidence = mentionEvidenceSnippet(input.text, aliases);
    }
  } else if (
    input.kind === "brand_recognition" &&
    mentioned &&
    !input.officialSiteCited &&
    !mentionEvidence
  ) {
    mentioned = false;
    mentionEvidence = null;
  }
  const cited = input.officialSiteCited;
  const en = input.locale === "en";
  const othersNote = formatOtherBusinessesNote(otherBusinesses, en);
  const siteAsSource = en ? "Your site was used as an information source in the answer." : "האתר שימש כמקור מידע בתשובה.";
  const appearedNoLink = en
    ? "The business appeared in the answer without a link to your official site."
    : "העסק הופיע בתשובה, אך ללא קישור לאתר הרשמי.";
  const listedNoLink = en
    ? "The business appeared in a list of options without a link to your official site."
    : "העסק הופיע ברשימת אפשרויות, ללא קישור לאתר הרשמי.";
  const recommendedNoLink = en
    ? "The business was explicitly recommended without a link to your official site."
    : "העסק הומלץ במפורש בתשובה, ללא קישור לאתר הרשמי.";

  let verdictReason = en ? "Answer received; classification from text and sources." : "התקבלה תשובה; הסיווג מבוסס על הניסוח והמקורות.";
  if (input.kind === "brand_recognition") {
    if (cited && mentioned) {
      verdictReason = en
        ? "The official site was cited and the business was described."
        : "האתר הרשמי שימש כמקור והעסק תואר בתשובה.";
    } else if (mentioned && !cited) {
      verdictReason = en
        ? "The business name appeared without a link to your site — not enough to confirm accuracy."
        : "שם העסק הופיע בלי קישור לאתר — לא מספיק לאימות מדויק.";
    } else if (!mentioned) {
      verdictReason =
        (en ? "Your business did not appear in this answer." : "בתשובה שהתקבלה לא הופיע העסק שלכם.") + othersNote;
    }
  } else if (cited && (recommended || mentioned)) {
    verdictReason = recommended
      ? en
        ? "The business was recommended and your site was cited as a source."
        : "העסק הומלץ במפורש והאתר שימש כמקור מידע."
      : siteAsSource;
  } else if (recommended) {
    verdictReason = recommendedNoLink;
  } else if (listed) {
    verdictReason = listedNoLink;
  } else if (mentioned) {
    verdictReason = appearedNoLink;
  } else if (cited) {
    verdictReason = siteAsSource;
  } else {
    verdictReason =
      (en ? "Your business did not appear in this answer." : "בתשובה שהתקבלה לא הופיע העסק שלכם.") + othersNote;
  }

  return {
    businessMentioned: mentioned,
    businessListed: listed,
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