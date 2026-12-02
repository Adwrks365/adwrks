import { inLanguageTag } from "@/i18n/locale";
import type { Locale } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/content/paths";
import { SITE } from "@/lib/site";
import { HUB_HE_PATH } from "../paths";
import type { LocationView } from "../registry";
import type { LocationPilotPageContent } from "./location-pilot-types";

const ORG_ID = `${SITE.domain}/#organization`;

export function buildLocationPilotJsonLd(
  view: LocationView,
  content: LocationPilotPageContent,
  locale: Locale,
): unknown[] {
  const pageUrl = absoluteUrl(view.path);

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "דף הבית", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "אזורי פעילות", item: absoluteUrl(HUB_HE_PATH) },
      { "@type": "ListItem", position: 3, name: content.hero.h1, item: pageUrl },
    ],
  };

  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    inLanguage: inLanguageTag(locale),
    mainEntity: content.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const areaServed: Record<string, string>[] = [
    { "@type": "City", name: content.schema.areaServedCity },
  ];
  if (content.schema.includeCountry) {
    areaServed.push({ "@type": "Country", name: "Israel" });
  }

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: content.seo.title,
      description: content.seo.description,
      inLanguage: inLanguageTag(locale),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.domain },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: content.schema.serviceName,
      serviceType: "שיווק דיגיטלי",
      url: pageUrl,
      provider: { "@id": ORG_ID },
      areaServed,
    },
    faq,
    breadcrumb,
  ];
}

/** @deprecated use buildLocationPilotJsonLd */
export { buildLocationPilotJsonLd as buildTelAvivPilotJsonLd };