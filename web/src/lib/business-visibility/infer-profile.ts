import type { AnalyzablePage } from "@/lib/site-check/findings";
import type { SiteKind } from "@/lib/site-check/site-kind";
import type { SiteCheckLocale } from "@/lib/site-check/types";
import { brandHintFromDomainAndOfferings } from "./brand-identity";
import { brandHintFromOfferings, inferBusinessNameFromSite } from "./business-name-inference";
import { stripVisualMarks } from "./clean-business-name";
import { isNavigationLabel } from "./service-candidates";
import { looksLikeServiceFragment } from "./business-name-quality";
import { extractJsonLdObjects, nodeTypes } from "./json-ld";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { offeringsFromSite } from "./offerings-from-site";
import { cleanServicePhrases } from "./service-phrases";
import { structuredServiceNames } from "./service-candidates";
import { inferBusinessScope } from "./business-scope";
import type { BusinessProfile, EvidenceRef } from "./types";

const COUNTRY_HINTS: { pattern: RegExp; code: string; labelHe: string; labelEn: string }[] = [
  { pattern: /\bisrael\b|ישראל|תל[- ]?אביב|חיפה|ירושלים|נתניה/i, code: "IL", labelHe: "ישראל", labelEn: "Israel" },
  { pattern: /\bunited states\b|\busa\b|\bny\b|\bcalifornia\b/i, code: "US", labelHe: "ארה״ב", labelEn: "United States" },
  { pattern: /\bunited kingdom\b|\buk\b|\blondon\b/i, code: "GB", labelHe: "בריטניה", labelEn: "United Kingdom" },
  { pattern: /\bgermany\b|\bdeutschland\b|\bberlin\b/i, code: "DE", labelHe: "גרמניה", labelEn: "Germany" },
];

function detectHtmlLang(html: string): string[] {
  const langs = new Set<string>();
  const htmlTag = html.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i);
  if (htmlTag?.[1]) langs.add(htmlTag[1].split("-")[0]!.toLowerCase());
  const hreflang = html.matchAll(/\bhreflang\s*=\s*["']([^"']+)["']/gi);
  for (const m of hreflang) langs.add(m[1]!.split("-")[0]!.toLowerCase());
  return [...langs];
}

function marketCandidatesFromText(text: string, locale: SiteCheckLocale): { code: string; label: string }[] {
  const found: { code: string; label: string; index: number }[] = [];
  for (const hint of COUNTRY_HINTS) {
    const m = hint.pattern.exec(text);
    if (m) {
      found.push({
        code: hint.code,
        label: locale === "en" ? hint.labelEn : hint.labelHe,
        index: m.index ?? 0,
      });
    }
  }
  found.sort((a, b) => a.index - b.index);
  const uniq: { code: string; label: string }[] = [];
  for (const row of found) {
    if (!uniq.some((u) => u.code === row.code)) uniq.push({ code: row.code, label: row.label });
  }
  return uniq;
}

export function inferBusinessProfile(input: {
  locale: SiteCheckLocale;
  siteKind: SiteKind;
  domain: string;
  homeUrl: string;
  pages: readonly AnalyzablePage[];
  pageHtml: Map<string, string>;
}): BusinessProfile {
  const evidence: EvidenceRef[] = [];
  const home = input.pages.find((p) => p.role === "home");
  const homeHtml = home ? input.pageHtml.get(home.url) ?? input.pageHtml.get(home.url.replace(/\/$/, "")) : undefined;

  let jsonLdName: string | null = null;
  if (homeHtml) {
    const nodes = extractJsonLdObjects(homeHtml);
    for (const node of nodes) {
      const types = nodeTypes(node);
      if (types.some((t) => /Organization|LocalBusiness|Store|Product|SoftwareApplication/i.test(t))) {
        const name = node["name"];
        if (typeof name === "string" && !jsonLdName) {
          jsonLdName = name;
          evidence.push({
            label: input.locale === "en" ? "Structured data name" : "שם בנתונים מובנים",
            pageUrl: input.homeUrl,
          });
        }
      }
    }
  }

  const supplementalHtml = [...input.pageHtml.values()].filter((h) => h && h !== homeHtml);
  const nameResult = inferBusinessNameFromSite({
    pages: input.pages,
    jsonLdName,
    homeHtml,
    supplementalHtml,
  });

  const offeringsRaw = offeringsFromSite({
    pages: input.pages,
    pageHtml: input.pageHtml.values(),
    home,
    pageHtmlByUrl: input.pageHtml,
    businessName: nameResult.name,
  });

  const siteLanguages = homeHtml ? detectHtmlLang(homeHtml) : [];
  if (siteLanguages.length === 0) siteLanguages.push(input.locale);

  const offerings = offeringsRaw.filter(
    (o) => !discoveryQueryIncludesBrand(o, nameResult.name, input.domain),
  );
  if (offerings[0] && home) {
    evidence.push({
      label: input.locale === "en" ? "Homepage / service wording" : "ניסוח בדף הבית או בשירות",
      pageUrl: home.url,
    });
  }

  const corpus = [
    home?.parsed.title,
    home?.parsed.metaDescription,
    home?.parsed.h1.join(" "),
    ...offerings,
    home?.parsed.visibleTextLength ? visibleSnippet(homeHtml) : "",
  ]
    .filter(Boolean)
    .join("\n");

  const markets = marketCandidatesFromText(corpus, input.locale);
  const defaultMarket =
    markets[0] ??
    (input.locale === "en"
      ? { code: "US", label: "United States" }
      : { code: "IL", label: "ישראל" });

  const services = cleanServicePhrases({
    offerings: [...offerings, ...structuredServiceNames(input.pageHtml.values())],
    businessName: nameResult.name,
    domain: input.domain,
    serviceAreas: [],
    locale: input.locale,
  });

  const scope = inferBusinessScope({
    siteKind: input.siteKind,
    pages: input.pages,
    homeHtml,
    home: home ?? undefined,
    offerings: services,
    corpus,
    defaultCountryLabel: defaultMarket.label,
  });

  const serviceAreas = scope.serviceAreas;

  const alternateMarkets = markets.slice(1).map((m) => ({
    countryCode: m.code,
    countryLabel: m.label,
    reason:
      input.locale === "en"
        ? "Mentioned on scanned pages"
        : "אוזכר בעמודים שנסרקו",
  }));

  const localSignals = scope.businessModel === "local";
  const needsMarketConfirmation = markets.length > 1;
  const searchLanguage = siteLanguages.includes("he") ? "he" : siteLanguages.includes("en") ? "en" : input.locale;

  const marketQuestion =
    needsMarketConfirmation && input.locale === "en"
      ? "In which region do your customers usually search for this service?"
      : needsMarketConfirmation
        ? "באיזה אזור הלקוחות שלכם בדרך כלל מחפשים את השירות?"
        : null;

  let cleanedName = nameResult.name ? stripVisualMarks(nameResult.name) : null;
  if (cleanedName && (isNavigationLabel(cleanedName) || looksLikeServiceFragment(cleanedName))) {
    cleanedName = null;
  }
  if (!cleanedName) {
    const fromOfferings = brandHintFromOfferings(offeringsRaw);
    if (fromOfferings) cleanedName = fromOfferings;
  }
  const domainBrandHint = !cleanedName
    ? brandHintFromDomainAndOfferings(input.domain, offeringsRaw)
    : null;
  if (!cleanedName && domainBrandHint) cleanedName = domainBrandHint;
  const nameLooksLikeNav = cleanedName ? isNavigationLabel(cleanedName) : true;
  const nameFromDomainHintOnly = Boolean(domainBrandHint && cleanedName === domainBrandHint);
  const nameEvidenceStrong = Boolean(
    jsonLdName || (nameResult.certain && !nameLooksLikeNav && !nameFromDomainHintOnly),
  );
  let confidence: BusinessProfile["confidence"] = "medium";
  if (offerings.length > 0 && nameEvidenceStrong) confidence = "high";
  if (offerings.length === 0) confidence = "low";
  if (!nameResult.certain || nameLooksLikeNav) confidence = confidence === "high" ? "medium" : "low";
  if (!cleanedName) confidence = "low";

  const verifyBusinessName =
    !cleanedName ||
    !nameResult.certain ||
    nameLooksLikeNav ||
    looksLikeServiceFragment(cleanedName);
  const verifyServiceAreas = scope.verifyServiceAreas;

  return {
    businessName: cleanedName,
    verifyBusinessName,
    verifyServiceAreas,
    domain: input.domain,
    homeUrl: input.homeUrl,
    businessModel: scope.businessModel,
    offerings: cleanServicePhrases({
      offerings: services,
      businessName: cleanedName,
      domain: input.domain,
      serviceAreas,
      locale: input.locale,
    }),
    audience:
      input.locale === "en"
        ? localSignals
          ? "Local customers"
          : input.siteKind === "store"
            ? "Online buyers"
            : "Business customers"
        : localSignals
          ? "לקוחות מקומיים"
          : input.siteKind === "store"
            ? "קונים אונליין"
            : "לקוחות עסקיים",
    siteLanguages,
    physicalLocation: scope.physicalLocation,
    audienceRegions: scope.audienceRegions.length > 0 ? scope.audienceRegions : undefined,
    serviceAreas: [...new Set(serviceAreas)].slice(0, 5),
    targetMarket: {
      countryCode: defaultMarket.code,
      countryLabel: defaultMarket.label,
      searchLanguage,
      label: defaultMarket.label,
    },
    alternateMarkets,
    needsMarketConfirmation,
    marketQuestion,
    confidence,
    evidence,
  };
}

function visibleSnippet(html?: string): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
    .slice(0, 4000);
}

export function applyMarketOverride(
  profile: BusinessProfile,
  countryCode: string,
  countryLabel: string,
): BusinessProfile {
  return {
    ...profile,
    needsMarketConfirmation: false,
    targetMarket: {
      ...profile.targetMarket,
      countryCode,
      countryLabel,
      label: countryLabel,
    },
  };
}