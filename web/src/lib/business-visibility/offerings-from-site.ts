import type { AnalyzablePage } from "@/lib/site-check/findings";
import { COMMON_AREAS_HE, stripAreas } from "./service-phrases";
import { isArticleUrl, isServiceCandidate, navServiceCandidates, structuredServiceNames } from "./service-candidates";

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function pushUnique(text: string, out: string[]): void {
  const t = normalize(text);
  if (t.length < 3 || t.length > 80 || out.includes(t)) return;
  if (!isServiceCandidate(t)) return;
  out.push(t);
}

function pushHeadingAsOffering(heading: string, out: string[]): void {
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
export function offeringsFromSite(input: {
  pages: readonly AnalyzablePage[];
  pageHtml: Iterable<string>;
  home: AnalyzablePage | undefined;
}): string[] {
  const out: string[] = [];

  for (const name of structuredServiceNames(input.pageHtml, 10)) {
    pushUnique(name, out);
  }

  for (const page of input.pages) {
    if (!page.readable || isArticleUrl(page.url)) continue;
    const isOffer =
      page.role === "inner" &&
      (page.commerceKind === "product" ||
        page.commerceKind === "category" ||
        page.intent?.service ||
        page.intent?.pricing ||
        /שירות|service|טיפול|treatment|מוצר|product/i.test(`${page.label} ${page.url}`));

    if (!isOffer && page.role !== "home") continue;

    for (const heading of headingsFromPage(page)) {
      pushHeadingAsOffering(heading, out);
      if (out.length >= 8) break;
    }
    if (out.length >= 8) break;
  }

  if (out.length < 3 && input.home) {
    for (const heading of headingsFromPage(input.home)) {
      pushHeadingAsOffering(heading, out);
    }
  }

  if (out.length < 2 && input.home) {
    for (const nav of navServiceCandidates(input.home, 6)) {
      pushUnique(nav, out);
    }
  }

  return out.slice(0, 8);
}