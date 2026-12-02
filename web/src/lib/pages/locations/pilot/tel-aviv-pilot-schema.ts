import { inLanguageTag } from "@/i18n/locale";
import type { Locale } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/content/paths";
import { SITE } from "@/lib/site";
import { HUB_HE_PATH } from "../paths";
import type { LocationView } from "../registry";
import { TEL_AVIV_PILOT_FAQ, TEL_AVIV_PILOT_HERO, TEL_AVIV_PILOT_SEO } from "./tel-aviv-pilot-he";

const ORG_ID = `${SITE.domain}/#organization`;

export function buildTelAvivPilotJsonLd(view: LocationView, locale: Locale): unknown[] {
  const pageUrl = absoluteUrl(view.path);

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "דף הבית", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "אזורי פעילות", item: absoluteUrl(HUB_HE_PATH) },
      { "@type": "ListItem", position: 3, name: TEL_AVIV_PILOT_HERO.h1, item: pageUrl },
    ],
  };

  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    inLanguage: inLanguageTag(locale),
    mainEntity: TEL_AVIV_PILOT_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: TEL_AVIV_PILOT_SEO.title,
      description: TEL_AVIV_PILOT_SEO.description,
      inLanguage: inLanguageTag(locale),
      isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.domain },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: "שיווק דיגיטלי בתל אביב",
      serviceType: "שיווק דיגיטלי",
      url: pageUrl,
      provider: { "@id": ORG_ID },
      areaServed: [
        { "@type": "City", name: "תל אביב" },
        { "@type": "Country", name: "Israel" },
      ],
    },
    faq,
    breadcrumb,
  ];
}