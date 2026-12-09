import { absoluteUrl } from "@/lib/content/paths";
import type { Locale } from "@/i18n/routing";
import { SITE } from "@/lib/site";
import { toolsHubPath } from "./catalog";
import type { ToolsHubCopy } from "./hub-copy";
import type { PageSpeedToolCopy } from "./pagespeed-tool-copy";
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

export function buildToolsHubJsonLd(path: string, locale: Locale, copy: ToolsHubCopy) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      webPage(path, copy.seoTitle, copy.seoDescription, locale),
      {
        "@type": "ItemList",
        name: copy.title,
        itemListElement: [],
      },
    ],
  };
}

export function buildWave2ScanToolJsonLd(path: string, locale: Locale, copy: Wave2ScanToolCopy) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      webPage(path, copy.seoTitle, copy.seoDescription, locale),
      {
        "@type": "SoftwareApplication",
        name: copy.title,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "ILS" },
      },
    ],
  };
}

export function buildPageSpeedToolJsonLd(path: string, locale: Locale, copy: PageSpeedToolCopy) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      webPage(path, copy.seoTitle, copy.seoDescription, locale),
      {
        "@type": "SoftwareApplication",
        name: copy.title,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "ILS" },
      },
    ],
  };
}

export function buildRoiToolJsonLd(path: string, locale: Locale, copy: RoiToolCopy) {
  return buildMarketingCalculatorToolJsonLd(path, locale, copy);
}

export function buildMarketingCalculatorToolJsonLd(
  path: string,
  locale: Locale,
  copy: MarketingToolCopy | RoiToolCopy,
) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      webPage(path, copy.seoTitle, copy.seoDescription, locale),
      {
        "@type": "SoftwareApplication",
        name: copy.title,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "ILS" },
      },
    ],
  };
}

export function toolBreadcrumbs(path: string, locale: Locale, currentLabel: string) {
  const hub = toolsHubPath(locale);
  return [
    { label: locale === "en" ? "Home" : "דף הבית", href: locale === "en" ? "/en/" : "/" },
    { label: locale === "en" ? "Tools" : "כלי בדיקה", href: hub },
    { label: currentLabel, href: path },
  ];
}