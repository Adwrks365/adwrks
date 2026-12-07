import { isMarketingClaim } from "./marketing-claims";
import { businessMentionAliases } from "./mention-aliases";

const TITLE_SEP = /\s*:\s+|\s+[-–|·]\s+/;

const HE_LEADING_FILLER = /^(?:חברת|חברות|הכי|מומלצ\S*|מקצועי\S*)\s+/;
const EN_LEADING_FILLER = /^(?:best|top|professional|recommended|the)\s+/i;
const HE_TRAILING_FILLER = /\s+(?:מקצועי\S*|מומלצ\S*|בזול|במחיר\s+\S+|24\/7)$/;

/** City names that turn a service into a location variant of it ("הובלות בתל אביב" ≈ "הובלות"). */
export const COMMON_AREAS_HE = [
  "ראשון לציון", "פתח תקווה", "פתח תקוה", "תל אביב", "באר שבע", "בני ברק", "רמת גן", "בת ים", "כפר סבא",
  "בית שמש", "הוד השרון", "רמת השרון", "קריית גת", "נס ציונה", "ראש העין", "אור יהודה", "כל הארץ",
  "ירושלים", "חיפה", "נתניה", "אשדוד", "חולון", "רחובות", "אשקלון", "הרצליה", "רעננה", "מודיעין",
  "חדרה", "נהריה", "עפולה", "אילת", "גבעתיים", "לוד", "רמלה", "יבנה", "טבריה", "צפת", "כרמיאל",
];

export const MAX_SERVICES = 6;

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Removes "in/from/to + area" and bare area names (Hebrew prefixes ב/מ/ל/ו). */
export function stripAreas(text: string, areas: readonly string[]): string {
  let out = text;
  for (const area of areas) {
    const a = area.trim();
    if (!a) continue;
    const esc = escapeRegex(a);
    out = out
      .replace(new RegExp(`(?:^|\\s)(?:ו?[במל]|ב?אזור|in|from|near)\\s*-?\\s*${esc}`, "gi"), " ")
      .replace(new RegExp(`(?:^|\\s)${esc}(?=\\s|$|[,.])`, "gi"), " ");
  }
  return out.replace(/\s+/g, " ").trim();
}

/** Comparison key: "הובלת דירה" ≈ "הובלות דירה", "Moving services" ≈ "moving service". */
function latinSignature(text: string): string {
  return (text.match(/[a-z0-9]{3,}/gi) ?? []).join(" ").toLowerCase();
}

export function serviceKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      let s = w;
      if (/^ה[\u05d0-\u05ea]{3,}/.test(s)) s = s.slice(1);
      s = s.replace(/(?:ות|ים|ת|ה|ן)$/u, "");
      s = s.replace(/(?:ies|es|s)$/i, "");
      return s;
    })
    .filter((w) => w.length > 0)
    .join(" ");
}

function cleanOne(raw: string, input: { aliases: string[]; areas: readonly string[] }): string[] {
  const segments = raw
    .replace(/\s+/g, " ")
    .split(TITLE_SEP)
    .flatMap((part) => part.split(/,(?=\s*[\p{L}])/u))
    .map((s) => s.trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const segment of segments) {
    const lower = segment.toLowerCase();
    if (input.aliases.some((a) => a.length >= 3 && lower.includes(a.toLowerCase()))) continue;
    if (isMarketingClaim(segment)) continue;
    let s = stripAreas(segment, input.areas);
    for (let prev = ""; prev !== s; ) {
      prev = s;
      s = s.replace(HE_LEADING_FILLER, "").replace(EN_LEADING_FILLER, "").replace(HE_TRAILING_FILLER, "");
    }
    s = s.replace(/^[\s,.\-–|]+|[\s,.\-–|?!]+$/g, "").trim();
    if (isMarketingClaim(s)) continue;
    if (s.length < 3 || s.length > 40) continue;
    if (s.split(/\s+/).length > 5) continue;
    out.push(s);
  }
  return out;
}

/**
 * Service phrases without brand, area, or SEO title noise, deduplicated by meaning.
 * Order is preserved so the site's leading service stays first.
 */
function isMostlyLatin(text: string): boolean {
  const he = (text.match(/[\u0590-\u05FF]/g) ?? []).length;
  const en = (text.match(/[a-z]/gi) ?? []).length;
  return en > 0 && en >= he;
}

function isSubsumedServiceKey(shorter: string, longer: string): boolean {
  if (shorter.length < 4 || longer.length <= shorter.length) return false;
  return longer.includes(shorter) || serviceKey(longer).includes(serviceKey(shorter));
}

export function cleanServicePhrases(input: {
  offerings: readonly string[];
  businessName: string | null;
  domain: string;
  serviceAreas: readonly string[];
  locale?: "he" | "en";
}): string[] {
  const aliases = businessMentionAliases(input.businessName, input.domain);
  const areas = [...input.serviceAreas, ...COMMON_AREAS_HE];
  const seen = new Set<string>();
  const seenLatin = new Set<string>();
  const out: string[] = [];
  for (const raw of input.offerings) {
    for (const phrase of cleanOne(raw, { aliases, areas })) {
      const key = serviceKey(phrase);
      if (!key || seen.has(key)) continue;
      if ([...seen].some((existingKey) => isSubsumedServiceKey(key, existingKey) || isSubsumedServiceKey(existingKey, key))) {
        continue;
      }
      const latin = latinSignature(phrase);
      if (latin && seenLatin.has(latin)) continue;
      seen.add(key);
      if (latin) seenLatin.add(latin);
      out.push(phrase);
    }
  }
  let filtered = out;
  if (input.locale === "he" && filtered.some((t) => /[\u0590-\u05FF]/.test(t))) {
    filtered = filtered.filter((t) => !isMostlyLatin(t));
  }
  if (input.locale === "en" && filtered.some((t) => /[a-z]/i.test(t) && !/[\u0590-\u05FF]/.test(t))) {
    filtered = filtered.filter((t) => !(/^[\u0590-\u05FF\s,.]+$/.test(t) && t.length > 8));
  }
  return filtered.slice(0, MAX_SERVICES);
}

/**
 * List shown as "what the business offers": a one-word category ("הובלות", "Moving") is dropped
 * when more specific services built on it are listed.
 */
export function servicesForDisplay(services: readonly string[]): string[] {
  const keys = services.map(serviceKey);
  return services.filter((s, i) => {
    const key = keys[i]!;
    if (key.includes(" ")) return true;
    return !keys.some((other, j) => j !== i && other.startsWith(`${key} `));
  });
}

/** "מהעיר" phrases describe leaving the area — a different intent from "בעיר". */
export function isOutboundAreaPhrase(text: string, areas: readonly string[]): boolean {
  return areas.some((area) => {
    const a = area.trim();
    if (!a) return false;
    return new RegExp(`(?:^|\\s)מ${escapeRegex(a)}(?=\\s|$)|\\bfrom\\s+${escapeRegex(a)}\\b`, "i").test(text);
  });
}
