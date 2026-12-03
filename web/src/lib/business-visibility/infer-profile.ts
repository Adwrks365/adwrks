import type { AnalyzablePage } from "@/lib/site-check/findings";
import type { SiteKind } from "@/lib/site-check/site-kind";
import type { SiteCheckLocale } from "@/lib/site-check/types";
import {
  businessNameFromPageTitle,
  metaContentFromHtml,
  serviceAreaFromCorpus,
} from "./business-name-from-title";
import { cleanBusinessName } from "./clean-business-name";
import { extractJsonLdObjects, nodeTypes } from "./json-ld";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { cleanServicePhrases } from "./service-phrases";
import { isArticleUrl, isServiceCandidate, navServiceCandidates, structuredServiceNames } from "./service-candidates";
import type { BusinessModel, BusinessProfile, EvidenceRef } from "./types";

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

function businessModelFrom(siteKind: SiteKind, offerings: string[], localSignals: boolean): BusinessModel {
  if (siteKind === "store") return "store";
  if (localSignals) return "local";
  if (offerings.some((o) => /software|saas|platform|app|מערכת|תוכנה/i.test(o))) return "saas";
  if (offerings.length > 2 || siteKind === "general") return "mixed";
  return "services";
}

function offeringsFromPages(pages: readonly AnalyzablePage[]): string[] {
  const out: string[] = [];
  const push = (text: string) => {
    const t = text.replace(/\s+/g, " ").trim();
    if (t.length >= 3 && t.length <= 80 && !out.includes(t)) out.push(t);
  };
  const home = pages.find((p) => p.role === "home" && p.readable);
  if (home) {
    const h1 = home.parsed.h1[0];
    if (h1 && isServiceCandidate(h1.split(/\s+[-–|]\s+/)[0] ?? h1)) push(h1);
    else if (home.parsed.title) push(home.parsed.title.replace(/\s+[-–|].*$/, ""));
  }
  for (const page of pages) {
    if (page.role !== "inner" || !page.readable || isArticleUrl(page.url)) continue;
    const heading = page.parsed.h1[0] || page.label;
    const isOffer =
      page.commerceKind === "product" ||
      page.commerceKind === "category" ||
      page.intent?.service ||
      /שירות|service|פתרון|solution/i.test(`${page.label} ${page.url}`);
    if (isOffer && isServiceCandidate(heading)) push(heading);
    if (out.length >= 5) break;
  }
  if (out.length === 0 && home?.parsed.title) push(home.parsed.title.split(/\s[-–|]/)[0] ?? home.parsed.title);
  return out.slice(0, 5);
}
function inferName(input: {
  pages: readonly AnalyzablePage[];
  jsonLdName: string | null;
  homeHtml?: string;
}): { name: string | null; certain: boolean } {
  if (input.jsonLdName?.trim()) {
    const name = cleanBusinessName(input.jsonLdName);
    return { name, certain: name === input.jsonLdName.trim() };
  }
  if (input.homeHtml) {
    const ogSite = metaContentFromHtml(input.homeHtml, "og:site_name");
    if (ogSite?.trim()) {
      const name = cleanBusinessName(ogSite);
      return { name, certain: name === ogSite.trim() };
    }
  }
  const contact = input.pages.find(
    (p) => p.readable && (/contact|יצירת|צור[- ]קשר/i.test(p.url) || /contact|יצירת קשר/i.test(p.label)),
  );
  if (contact?.parsed.title) {
    const fromContact = businessNameFromPageTitle(contact.parsed.title);
    if (fromContact?.certain) {
      return { name: fromContact.name, certain: true };
    }
  }
  const home = input.pages.find((p) => p.role === "home");
  if (!home?.parsed.title) return { name: null, certain: false };
  const fromTitle = businessNameFromPageTitle(home.parsed.title);
  if (fromTitle) return fromTitle;
  return { name: home.parsed.title.trim() || null, certain: false };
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
  let areaFromStructured = false;
  const serviceAreas: string[] = [];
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
        const area = node["areaServed"];
        if (typeof area === "string") {
          serviceAreas.push(area);
          areaFromStructured = true;
        }
        if (Array.isArray(area)) {
          for (const a of area) {
            if (typeof a === "string") {
              serviceAreas.push(a);
              areaFromStructured = true;
            }
            if (a && typeof a === "object" && typeof (a as { name?: string }).name === "string") {
              serviceAreas.push((a as { name: string }).name);
              areaFromStructured = true;
            }
          }
        }
      }
    }
  }

  const offeringsRaw = offeringsFromPages(input.pages);

  const siteLanguages = homeHtml ? detectHtmlLang(homeHtml) : [];
  if (siteLanguages.length === 0) siteLanguages.push(input.locale);

  const nameResult = inferName({ pages: input.pages, jsonLdName, homeHtml });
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
    ...serviceAreas,
    home?.parsed.visibleTextLength ? visibleSnippet(homeHtml) : "",
  ]
    .filter(Boolean)
    .join("\n");

  if (!areaFromStructured && corpus) {
    for (const city of serviceAreaFromCorpus(corpus)) {
      if (!serviceAreas.includes(city)) serviceAreas.push(city);
    }
  }

  const services = cleanServicePhrases({
    offerings: [...offerings, ...structuredServiceNames(input.pageHtml.values()), ...navServiceCandidates(home)],
    businessName: nameResult.name,
    domain: input.domain,
    serviceAreas,
  });

  const markets = marketCandidatesFromText(corpus, input.locale);
  const defaultMarket =
    markets[0] ??
    (input.locale === "en"
      ? { code: "US", label: "United States" }
      : { code: "IL", label: "ישראל" });

  const alternateMarkets = markets.slice(1).map((m) => ({
    countryCode: m.code,
    countryLabel: m.label,
    reason:
      input.locale === "en"
        ? "Mentioned on scanned pages"
        : "אוזכר בעמודים שנסרקו",
  }));

  const localSignals =
    serviceAreas.length > 0 ||
    input.pages.some(
      (p) =>
        p.parsed.contactPhones.length > 0 ||
        /maps\.google|waze|כתובת|address/i.test(
          `${p.parsed.title} ${p.parsed.metaDescription} ${p.parsed.links.map((l) => l.href).join(" ")}`,
        ),
    );
  const needsMarketConfirmation = markets.length > 1 || (localSignals && markets.length === 0);
  const searchLanguage = siteLanguages.includes("he") ? "he" : siteLanguages.includes("en") ? "en" : input.locale;

  const marketQuestion =
    needsMarketConfirmation && input.locale === "en"
      ? "In which region do your customers usually search for this service?"
      : needsMarketConfirmation
        ? "באיזה אזור הלקוחות שלכם בדרך כלל מחפשים את השירות?"
        : null;

  let confidence: BusinessProfile["confidence"] = "medium";
  if (offerings.length > 0 && (jsonLdName || home?.parsed.h1[0])) confidence = "high";
  if (offerings.length === 0) confidence = "low";
  if (!nameResult.certain) confidence = confidence === "high" ? "medium" : "low";

  const verifyBusinessName = !nameResult.name || !nameResult.certain;
  const verifyServiceAreas = serviceAreas.length === 0 || (!areaFromStructured && serviceAreas.length > 0);

  return {
    businessName: nameResult.name,
    verifyBusinessName,
    verifyServiceAreas,
    domain: input.domain,
    homeUrl: input.homeUrl,
    businessModel: businessModelFrom(input.siteKind, offerings, localSignals),
    offerings: services,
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