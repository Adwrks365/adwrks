/**
 * Live HTTP crawl → inferBusinessProfile + buildVisibilityPhrases.
 * Writes migration-audit/site-check/live-inference-audit-latest.json
 * testKind: "live_http" (not fixture, not provider API).
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchPublicHtml } from "../src/lib/site-check/fetch-page";
import { parsePageHtml } from "../src/lib/site-check/parse-page";
import { resolveHttpUrl } from "../src/lib/site-check/parse-page";
import type { AnalyzablePage } from "../src/lib/site-check/findings";
import { inferBusinessProfile } from "../src/lib/business-visibility/infer-profile";
import { buildVisibilityPhrases } from "../src/lib/site-check/build-visibility-phrases";
import { formatServiceAreasForDisplay } from "../src/lib/business-visibility/format-service-areas-display";
import { detectSiteKindFromSignals } from "../src/lib/site-check/site-kind";
import { pageIntent } from "../src/lib/site-check/select-pages";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(webRoot, "..", "migration-audit/site-check");
const OUT = join(OUT_DIR, "live-inference-audit-latest.json");

const TARGETS = [
  { id: "express-hovalot", url: "https://express-hovalot.co.il/", locale: "he" as const },
  { id: "sov-spa", url: "https://sov-spa.co.il/", locale: "he" as const },
  { id: "menofeyhasdai", url: "https://menofeyhasdai.co.il/", locale: "he" as const },
  { id: "adwrks", url: "https://adwrks.co.il/", locale: "he" as const },
  { id: "insytix", url: "https://insytix.co/", locale: "en" as const },
  { id: "store-steimatzky", url: "https://www.steimatzky.co.il/", locale: "he" as const },
  { id: "landing-wb-he", url: "https://adwrks.co.il/website-building/", locale: "he" as const },
];

const MAX_INNER = 6;
const READABLE_MIN = 120;

async function crawlSite(entryUrl: string, locale: "he" | "en") {
  const homeFetch = await fetchPublicHtml(entryUrl, { timeoutMs: 22_000, retries: 1 });
  if (!homeFetch.ok || !homeFetch.html) {
    return {
      ok: false as const,
      error: !homeFetch.ok ? homeFetch.reason : "fetch_failed",
    };
  }
  const homeUrl = homeFetch.url;
  const domain = new URL(homeUrl).hostname.replace(/^www\./i, "");
  const pageHtml = new Map<string, string>();
  pageHtml.set(homeUrl, homeFetch.html);

  const homeParsed = parsePageHtml(homeFetch.html, homeUrl);
  const innerUrls = new Set<string>();
  for (const link of homeParsed.navLinks ?? []) {
    const resolved = resolveHttpUrl(link.href, homeUrl);
    if (!resolved || resolved === homeUrl) continue;
    try {
      if (new URL(resolved).hostname.replace(/^www\./i, "") !== domain) continue;
    } catch {
      continue;
    }
    innerUrls.add(resolved);
    if (innerUrls.size >= MAX_INNER) break;
  }

  const pages: AnalyzablePage[] = [
    {
      url: homeUrl,
      label: locale === "en" ? "Homepage" : "דף הבית",
      role: "home",
      parsed: homeParsed,
      headerRobots: "",
      truncated: false,
      readable: homeParsed.visibleTextLength >= READABLE_MIN,
      isEntry: true,
      intent: pageIntent(homeUrl, homeParsed.title),
    },
  ];

  for (const inner of innerUrls) {
    const f = await fetchPublicHtml(inner, { timeoutMs: 15_000, retries: 0 });
    if (!f.ok || !f.html) continue;
    pageHtml.set(f.url, f.html);
    const parsed = parsePageHtml(f.html, f.url);
    const readable = parsed.visibleTextLength >= READABLE_MIN;
    pages.push({
      url: f.url,
      label: parsed.title.slice(0, 48) || f.url,
      role: "inner",
      parsed,
      headerRobots: "",
      truncated: false,
      readable,
      isEntry: false,
      intent: pageIntent(f.url, parsed.title),
    });
  }

  const siteKind = detectSiteKindFromSignals({
    entryIsHome: true,
    entryParsed: homeParsed,
    homeParsed,
    innerLinkCount: pages.length - 1,
  });
  const profile = inferBusinessProfile({
    locale,
    siteKind,
    domain,
    homeUrl,
    pages,
    pageHtml,
  });
  const phrases = buildVisibilityPhrases({ pages, siteKind, locale, profile });

  return {
    ok: true as const,
    domain,
    homeUrl,
    siteKind,
    pagesCrawled: pages.length,
    profile: {
      businessName: profile.businessName,
      verifyBusinessName: profile.verifyBusinessName,
      businessModel: profile.businessModel,
      confidence: profile.confidence,
      offerings: profile.offerings,
      serviceAreasDisplay: formatServiceAreasForDisplay(profile.serviceAreas, profile.audienceRegions),
      physicalLocation: profile.physicalLocation,
      targetMarket: profile.targetMarket.countryLabel,
    },
    phrases: phrases.map((p) => p.text),
  };
}

const report = {
  generatedAt: new Date().toISOString(),
  testKind: "live_http" as const,
  note: "Real HTTP crawl; not DataForSEO/Scrapingdog; not WordPress fixtures.",
  sites: [] as unknown[],
};

for (const target of TARGETS) {
  console.log(`Crawling ${target.id}…`);
  try {
    const result = await crawlSite(target.url, target.locale);
    report.sites.push({ id: target.id, entry: target.url, ...result });
  } catch (e) {
    report.sites.push({
      id: target.id,
      entry: target.url,
      ok: false,
      error: e instanceof Error ? e.message : "unknown",
    });
  }
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log("Wrote", OUT);