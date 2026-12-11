import { absoluteUrl } from "@/lib/content/paths";
import type { Locale } from "@/i18n/routing";
import { SITE } from "@/lib/site";
import { liveToolsForHub, toolsHubPath } from "./catalog";
import type { ToolsHubCopy } from "./hub-copy";
import type { PageSpeedToolCopy, ToolFaqItem } from "./pagespeed-tool-copy";
import type { Wave2ScanToolCopy } from "./wave2-scan-tool-copy";
import type { RoiToolCopy } from "./roi-tool-copy";
import type { MarketingToolCopy } from "./marketing-tool-copy";

function webPage(path: string, name: string, description: string, locale: Locale) {
  return {
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: locale === "en" ? "en" : "he-IL",
    isPartOf: { "@id": `${SITE.domain}/#website` },
  };
}

function breadcrumbList(path: string, locale: Locale, currentLabel: string) {
  const hub = toolsHubPath(locale);
  const homePath = locale === "en" ? "/en/" : "/";
  const homeLabel = locale === "en" ? "Home" : "דף הבית";
  const hubLabel = locale === "en" ? "Tools" : "כלי בדיקה";
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path)}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: homeLabel, item: absoluteUrl(homePath) },
      { "@type": "ListItem", position: 2, name: hubLabel, item: absoluteUrl(hub) },
      { "@type": "ListItem", position: 3, name: currentLabel, item: absoluteUrl(path) },
    ],
  };
}

function softwareApplication(name: string) {
  return {
    "@type": "SoftwareApplication",
    name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "ILS" },
  };
}

function faqPage(path: string, locale: Locale, faq: ToolFaqItem[]) {
  if (!faq.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    inLanguage: locale === "en" ? "en" : "he-IL",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

function toolGraph(
  path: string,
  locale: Locale,
  copy: { seoTitle: string; seoDescription: string; title: string; faq?: ToolFaqItem[] },
) {
  const graph: unknown[] = [
    webPage(path, copy.seoTitle, copy.seoDescription, locale),
    softwareApplication(copy.title),
    breadcrumbList(path, locale, copy.title),
  ];
  const faq = faqPage(path, locale, copy.faq ?? []);
  if (faq) graph.push(faq);
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function hubBreadcrumbList(path: string, locale: Locale, currentLabel: string) {
  const homePath = locale === "en" ? "/en/" : "/";
  const homeLabel = locale === "en" ? "Home" : "דף הבית";
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path)}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: homeLabel, item: absoluteUrl(homePath) },
      { "@type": "ListItem", position: 2, name: currentLabel, item: absoluteUrl(path) },
    ],
  };
}

export function buildToolsHubJsonLd(path: string, locale: Locale, copy: ToolsHubCopy) {
  const tools = liveToolsForHub(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      webPage(path, copy.seoTitle, copy.seoDescription, locale),
      hubBreadcrumbList(path, locale, copy.title),
      {
        "@type": "ItemList",
        "@id": `${absoluteUrl(path)}#tool-list`,
        name: copy.title,
        numberOfItems: tools.length,
        itemListElement: tools.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.labels[locale].title,
          url: absoluteUrl(tool.href(locale)),
        })),
      },
    ],
  };
}

export function buildWave2ScanToolJsonLd(path: string, locale: Locale, copy: Wave2ScanToolCopy) {
  return toolGraph(path, locale, copy);
}

export function buildPageSpeedToolJsonLd(path: string, locale: Locale, copy: PageSpeedToolCopy) {
  return toolGraph(path, locale, copy);
}

export function buildRoiToolJsonLd(path: string, locale: Locale, copy: RoiToolCopy) {
  return buildMarketingCalculatorToolJsonLd(path, locale, copy);
}

export function buildMarketingCalculatorToolJsonLd(
  path: string,
  locale: Locale,
  copy: MarketingToolCopy | RoiToolCopy,
) {
  return toolGraph(path, locale, copy);
}

export function toolBreadcrumbs(path: string, locale: Locale, currentLabel: string) {
  const hub = toolsHubPath(locale);
  return [
    { label: locale === "en" ? "Home" : "דף הבית", href: locale === "en" ? "/en/" : "/" },
    { label: locale === "en" ? "Tools" : "כלי בדיקה", href: hub },
    { label: currentLabel, href: path },
  ];
}