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
import { isArticleUrl, isServiceCandidate, navServiceCandidates, structuredServiceNames } from "./service-candidates";

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function pushUnique(text: string, out: string[]): void {
  const t = normalize(text);
  if (t.length < 3 || t.length > 80 || out.includes(t)) return;
  if (looksLikePersonName(t)) return;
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