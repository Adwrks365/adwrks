import type { LocationPilotPageContent } from "./location-pilot-types";
import {
  TEL_AVIV_PILOT_BUSINESS_TYPES,
  TEL_AVIV_PILOT_CONTACT,
  TEL_AVIV_PILOT_FAQ,
  TEL_AVIV_PILOT_FAQ_TITLE,
  TEL_AVIV_PILOT_FINAL_CTA,
  TEL_AVIV_PILOT_HERO,
  TEL_AVIV_PILOT_LOCAL_NATIONWIDE,
  TEL_AVIV_PILOT_PROCESS,
  TEL_AVIV_PILOT_SERVICES,
  TEL_AVIV_PILOT_SEO,
  TEL_AVIV_PILOT_VALUE,
} from "./tel-aviv-pilot-he";

/** Frozen prod Tel Aviv copy — do not edit strings here; wire only. */
export function getTelAvivPilotPageContent(): LocationPilotPageContent {
  return {
    seo: TEL_AVIV_PILOT_SEO,
    hero: {
      badge: TEL_AVIV_PILOT_HERO.badge,
      h1: TEL_AVIV_PILOT_HERO.h1,
      lead: TEL_AVIV_PILOT_HERO.lead,
      subLead: TEL_AVIV_PILOT_HERO.subLead,
      perkLine: TEL_AVIV_PILOT_HERO.perkLine,
      primaryCta: TEL_AVIV_PILOT_HERO.primaryCta,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בתל אביב",
    services: {
      label: TEL_AVIV_PILOT_SERVICES.label,
      title: TEL_AVIV_PILOT_SERVICES.title,
      intro: TEL_AVIV_PILOT_SERVICES.intro,
      cards: [...TEL_AVIV_PILOT_SERVICES.cards],
    },
    value: {
      title: TEL_AVIV_PILOT_VALUE.title,
      leadParagraph: TEL_AVIV_PILOT_VALUE.paragraphs[0],
      tagline: TEL_AVIV_PILOT_VALUE.tagline,
      pricingHref: TEL_AVIV_PILOT_VALUE.pricingHref,
      pricingCta: TEL_AVIV_PILOT_VALUE.pricingCta,
      benefitCards: [...TEL_AVIV_PILOT_VALUE.benefitCards],
    },
    businessTypes: {
      title: TEL_AVIV_PILOT_BUSINESS_TYPES.title,
      items: [...TEL_AVIV_PILOT_BUSINESS_TYPES.items],
    },
    localNationwide: {
      label: TEL_AVIV_PILOT_LOCAL_NATIONWIDE.label,
      title: TEL_AVIV_PILOT_LOCAL_NATIONWIDE.title,
      paragraphs: [...TEL_AVIV_PILOT_LOCAL_NATIONWIDE.paragraphs],
      examples: [...TEL_AVIV_PILOT_LOCAL_NATIONWIDE.examples],
      editorialImageAlt: "אסטרטגיית שיווק דיגיטלי בפריסה ארצית",
    },
    process: {
      label: TEL_AVIV_PILOT_PROCESS.label,
      title: TEL_AVIV_PILOT_PROCESS.title,
      steps: [...TEL_AVIV_PILOT_PROCESS.steps],
    },
    faqTitle: TEL_AVIV_PILOT_FAQ_TITLE,
    faq: [...TEL_AVIV_PILOT_FAQ],
    contact: {
      title: TEL_AVIV_PILOT_CONTACT.title,
      intro: TEL_AVIV_PILOT_CONTACT.intro,
      submitLabel: TEL_AVIV_PILOT_CONTACT.submitLabel,
    },
    finalCta: {
      title: TEL_AVIV_PILOT_FINAL_CTA.title,
      body: TEL_AVIV_PILOT_FINAL_CTA.body,
    },
    schema: {
      serviceName: "שיווק דיגיטלי בתל אביב",
      areaServedCity: "תל אביב",
      includeCountry: true,
    },
    pageClassSuffix: "tel-aviv-pilot",
    geography: { primaryRegionId: "center" },
  };
}