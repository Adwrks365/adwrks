import { looksLikeServiceOrSeoHeadline } from "./business-name-headline";

function decodeHtml(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

const STRIP_NOISE = /<script\b[\s\S]*?<\/script>/gi;

const PRICING_HINT = /מחירון|מחירים|מחיר\s|₪|ש[\"״']?ח|החל מ-|starting at|\$[\d]|per month|לחודש/i;

function stripTags(chunk: string): string {
  return decodeHtml(chunk.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function collectTags(html: string, tag: "h2" | "h3"): string[] {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const text = stripTags(m[1] ?? "");
    if (text) out.push(text);
  }
  return out;
}

function collectListItems(html: string, limit: number): string[] {
  const cleaned = html.replace(STRIP_NOISE, " ");
  const re = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(cleaned))) {
    const text = stripTags(m[1] ?? "");
    if (text.length < 3 || text.length > 55) continue;
    if (PRICING_HINT.test(text)) continue;
    if (!out.includes(text)) out.push(text);
    if (out.length >= limit) break;
  }
  return out;
}

export function contentOfferingsFromHtml(html: string | undefined): string[] {
  if (!html) return [];
  const headings = [...collectTags(html, "h2"), ...collectTags(html, "h3")];
  const lists = collectListItems(html, 14);
  return [...headings, ...lists];
}

/** Short labels from meta/OG copy (e.g. SOV «עיסוי ראש עם מים»). */
export function metaServiceSnippetsFromHtml(html: string): string[] {
  const snippets: string[] = [];
  const metaChunk = html.slice(0, 120_000);
  const desc =
    metaChunk.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ??
    metaChunk.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)?.[1] ??
    metaChunk.match(/property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] ??
    "";
  const text = decodeHtml(desc).replace(/\s+/g, " ");
  if (/עיסוי ראש יפני/.test(text)) snippets.push("עיסוי ראש יפני");
  if (/עיסוי ראש[^.]{0,36}מים/.test(text)) snippets.push("עיסוי ראש עם מים");
  return [...new Set(snippets)];
}

export function homeTitleAsService(title: string): string | null {
  const t = title.replace(/\s*[⋆★•|–-]\s*.+$/u, "").replace(/\s+/g, " ").trim();
  if (!looksLikeServiceOrSeoHeadline(t)) return null;
  return t;
}

export function looksLikePersonName(text: string): boolean {
  const t = text.trim();
  if (!/^[\p{Script=Hebrew}]{2,}\s+[\p{Script=Hebrew}]{2,}$/u.test(t)) return false;
  return !/עיסוי|טיפול|ספא|שיווק|קידום|הובל|מרפא|יופי|פנים|גוף|שירות/i.test(t);
}

export function isGenericAgencyOffering(text: string): boolean {
  return /^(?:סוכנות שיווק דיגיטלי|שיווק דיגיטלי|digital marketing agency)$/i.test(text.trim());
}

const SECTION_NOISE =
  /^(?:מה הלקוחות|ממליצים|קצת עלינו|הצוות(?:\s+שלנו)?|חוויית|לקוחות ממליצים|שאלות ותשובות|המלצות|גלריה|צור קשר|about us|our team|testimonials|the experience|faq|frequently asked)/i;

export function isPricingOrGenericHeading(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  if (PRICING_HINT.test(t)) return true;
  if (SECTION_NOISE.test(t)) return true;
  if (/^(?:למה לבחור|יתרונות|השירותים שלנו|our services|why choose)/i.test(t)) return true;
  if (/הרווחה|חוויית|פינוק|wellness experience|חוויה\b|luxury experience|יתרונותינו/i.test(t)) return true;
  if (/^(?:החוויה|חוויית הפינוק|הרווחה וחוויית)/i.test(t)) return true;
  return false;
}