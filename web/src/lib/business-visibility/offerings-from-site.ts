import type { AnalyzablePage } from "@/lib/site-check/findings";
import {
  contentOfferingsFromHtml,
  metaServiceSnippetsFromHtml,
  homeTitleAsService,
  isGenericAgencyOffering,
  isPricingOrGenericHeading,
  looksLikePersonName,
} from "./content-offerings";
import { normalizeBrandComparable } from "./brand-identity";
import { COMMON_AREAS_HE, stripAreas } from "./service-phrases";
import { isMarketingClaim } from "./marketing-claims";
import { isArticleUrl, isServiceCandidate, navServiceCandidates, structuredServiceNames } from "./service-candidates";

const OFFER_CUE =
  /(?:מציע(?:ה|ים)?|מתמחה|מתמחים|מספק(?:ים|ת)?|כולל(?:ים)?|עוסק(?:ים|ת)?|\boffers?\b|\bspecializ(?:e|es|ing)\b|\bprovides?\b)/i;

const DISTRIBUTABLE_HEAD =
  /^(?:הובלת|הובלות|שירותי|שירות|טיפולי|טיפול|ייעוץ|בניית|בנייה|תיקון|התקנת|עיסוי|ניהול|קידום|פרסום|אחסון|אריזת|השכרת|מכירת)$/;

/** "הובלת דירות ומשרדים" → "הובלת דירות" + "הובלת משרדים" when the head is a service noun. */
export function expandCoordinatedService(phrase: string): string[] {
  const match = phrase.match(/^(.+?)\s+ו(?:ְ)?\s*(.+)$/u);
  if (!match) return [phrase];
  const left = match[1]!.trim();
  const right = match[2]!.trim();
  const rightWords = right.split(/\s+/);
  if (rightWords.length === 1 && !isMarketingClaim(right)) {
    const head = left.split(/\s+/)[0] ?? "";
    if (DISTRIBUTABLE_HEAD.test(head) && left.split(/\s+/).length >= 2) {
      const distributed = `${head} ${right}`;
      if (
        isServiceCandidate(left) &&
        isServiceCandidate(distributed) &&
        !isMarketingClaim(left) &&
        !isMarketingClaim(distributed)
      ) {
        return [left, distributed];
      }
    }
  }
  if (
    isServiceCandidate(left) &&
    isServiceCandidate(right) &&
    !isMarketingClaim(left) &&
    !isMarketingClaim(right)
  ) {
    return [left, right];
  }
  return [phrase];
}

/**
 * Services the site states in its own summary ("מציעה הובלת דירות ומשרדים, שירותי אריזה").
 * Marketing adjectives are dropped. Returns [] when the page does not state an offer.
 */
export function serviceClausesFromSummary(text: string): string[] {
  const out: string[] = [];
  for (const sentence of text.split(/[.!?\n]+/)) {
    const cue = OFFER_CUE.exec(sentence);
    if (!cue || cue.index === undefined) continue;
    const tail = sentence.slice(cue.index + cue[0].length);
    for (const part of tail.split(/[,;]/)) {
      let clause = stripAreas(part, COMMON_AREAS_HE)
        .replace(/^(?:גם|של|את|עבור|לקוחות)\s+/u, "")
        .replace(/(?:^|\s+)ו?ה?סביבה(?=\s|$)/gu, " ")
        .replace(/[.:]+$/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (!clause || isPricingOrGenericHeading(clause)) continue;
      for (const expanded of expandCoordinatedService(clause)) {
        pushUnique(expanded, out);
      }
    }
  }
  return out;
}

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function pushUnique(text: string, out: string[]): void {
  const t = normalize(text);
  if (t.length < 3 || t.length > 80 || out.includes(t)) return;
  if (looksLikePersonName(t)) return;
  if (isPricingOrGenericHeading(t)) return;
  if (!isServiceCandidate(t)) return;
  out.push(t);
}

function pushHeadingAsOffering(heading: string, out: string[]): void {
  if (isPricingOrGenericHeading(heading)) return;
  const base = normalize(heading);
  pushUnique(base, out);
  const withoutArea = stripAreas(base, COMMON_AREAS_HE);
  if (withoutArea && withoutArea !== base) pushUnique(withoutArea, out);
}

function headingsFromPage(page: AnalyzablePage): string[] {
  return page.parsed.h1.map(normalize).filter(Boolean);
}

/**
 * Services/products from structured data, service pages and body headings — not menu labels alone.
 */
function h1LooksLikeBrand(home: AnalyzablePage, businessName: string | null): boolean {
  const h1 = home.parsed.h1[0]?.trim() ?? "";
  if (!h1) return false;
  if (businessName && normalizeBrandComparable(h1) === normalizeBrandComparable(businessName)) return true;
  return /beauty spa|ספא\b/i.test(h1) && !/עיסוי|טיפול|massage/i.test(h1);
}

function htmlForPage(
  page: AnalyzablePage,
  pageHtml: Map<string, string> | undefined,
): string | undefined {
  if (!pageHtml) return undefined;
  return pageHtml.get(page.url) ?? pageHtml.get(page.url.replace(/\/$/, ""));
}

export function offeringsFromSite(input: {
  pages: readonly AnalyzablePage[];
  pageHtml: Iterable<string>;
  home: AnalyzablePage | undefined;
  pageHtmlByUrl?: Map<string, string>;
  businessName?: string | null;
}): string[] {
  const out: string[] = [];
  const htmlMap = input.pageHtmlByUrl;

  for (const name of structuredServiceNames(input.pageHtml, 12)) {
    pushUnique(name, out);
  }

  if (input.home) {
    const homeHtml = htmlForPage(input.home, htmlMap);
    const stated = serviceClausesFromSummary(input.home.parsed.metaDescription ?? "");
    if (stated.length >= 2) {
      out.length = 0;
      const titleService = homeTitleAsService(input.home.parsed.title);
      if (titleService) pushHeadingAsOffering(titleService, out);
      for (const clause of stated) pushUnique(clause, out);
      for (const name of structuredServiceNames(homeHtml ? [homeHtml] : [], 6)) pushUnique(name, out);
      return out.slice(0, 8);
    }
    for (const snip of metaServiceSnippetsFromHtml(homeHtml ?? "")) {
      pushUnique(snip, out);
    }
    const titleService = homeTitleAsService(input.home.parsed.title);
    if (titleService) pushHeadingAsOffering(titleService, out);
    if (!h1LooksLikeBrand(input.home, input.businessName ?? null)) {
      for (const heading of headingsFromPage(input.home)) {
        pushHeadingAsOffering(heading, out);
      }
    }
  }

  for (const page of input.pages) {
    if (!page.readable || isArticleUrl(page.url)) continue;
    const isOffer =
      page.role === "inner" &&
      (page.commerceKind === "product" ||
        page.commerceKind === "category" ||
        page.intent?.service ||
        (/שירות|service|טיפול|treatment|מוצר|product/i.test(`${page.label} ${page.url}`) &&
          !page.intent?.pricing));

    if (!isOffer && page.role !== "home") continue;

    for (const heading of headingsFromPage(page)) {
      pushHeadingAsOffering(heading, out);
      if (out.length >= 10) break;
    }
    if (out.length >= 10) break;
  }

  for (const page of input.pages) {
    if (!page.readable || isArticleUrl(page.url)) continue;
    const html = htmlForPage(page, htmlMap);
    for (const line of contentOfferingsFromHtml(html)) {
      if (isPricingOrGenericHeading(line)) continue;
      pushHeadingAsOffering(line, out);
      if (out.length >= 12) break;
    }
  }

  const mostlyGeneric = out.length > 0 && out.every((o) => isGenericAgencyOffering(o));
  if (out.length < 3 || mostlyGeneric) {
    if (mostlyGeneric) out.length = 0;
    if (input.home) {
      for (const nav of navServiceCandidates(input.home, 10)) {
        pushUnique(nav, out);
      }
    }
  }

  return out.slice(0, 8);
}