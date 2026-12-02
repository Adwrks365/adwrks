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
import {
  TEL_AVIV_PILOT_BUSINESS_TYPES as TEL_AVIV_PILOT_BUSINESS_TYPES_EN,
  TEL_AVIV_PILOT_FAQ as TEL_AVIV_PILOT_FAQ_EN,
  TEL_AVIV_PILOT_FAQ_TITLE as TEL_AVIV_PILOT_FAQ_TITLE_EN,
  TEL_AVIV_PILOT_HERO as TEL_AVIV_PILOT_HERO_EN,
  TEL_AVIV_PILOT_LOCAL_NATIONWIDE as TEL_AVIV_PILOT_LOCAL_NATIONWIDE_EN,
  TEL_AVIV_PILOT_PROCESS as TEL_AVIV_PILOT_PROCESS_EN,
  TEL_AVIV_PILOT_SERVICES as TEL_AVIV_PILOT_SERVICES_EN,
  TEL_AVIV_PILOT_SEO as TEL_AVIV_PILOT_SEO_EN,
  TEL_AVIV_PILOT_VALUE as TEL_AVIV_PILOT_VALUE_EN,
  TEL_AVIV_PILOT_CONTACT as TEL_AVIV_PILOT_CONTACT_EN,
  TEL_AVIV_PILOT_FINAL_CTA as TEL_AVIV_PILOT_FINAL_CTA_EN,
} from "./tel-aviv-pilot-en";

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

export function getTelAvivPilotPageContentEn(): LocationPilotPageContent {
  return {
    seo: TEL_AVIV_PILOT_SEO_EN,
    hero: {
      badge: TEL_AVIV_PILOT_HERO_EN.badge,
      h1: TEL_AVIV_PILOT_HERO_EN.h1,
      lead: TEL_AVIV_PILOT_HERO_EN.lead,
      subLead: TEL_AVIV_PILOT_HERO_EN.subLead,
      perkLine: TEL_AVIV_PILOT_HERO_EN.perkLine,
      primaryCta: TEL_AVIV_PILOT_HERO_EN.primaryCta,
    },
    breadcrumbCurrent: "Digital marketing in Tel Aviv",
    services: {
      label: TEL_AVIV_PILOT_SERVICES_EN.label,
      title: TEL_AVIV_PILOT_SERVICES_EN.title,
      intro: TEL_AVIV_PILOT_SERVICES_EN.intro,
      cards: [...TEL_AVIV_PILOT_SERVICES_EN.cards],
    },
    value: {
      title: TEL_AVIV_PILOT_VALUE_EN.title,
      leadParagraph: TEL_AVIV_PILOT_VALUE_EN.paragraphs[0],
      tagline: TEL_AVIV_PILOT_VALUE_EN.tagline,
      pricingHref: TEL_AVIV_PILOT_VALUE_EN.pricingHref,
      pricingCta: TEL_AVIV_PILOT_VALUE_EN.pricingCta,
      benefitCards: [...TEL_AVIV_PILOT_VALUE_EN.benefitCards],
    },
    businessTypes: {
      title: TEL_AVIV_PILOT_BUSINESS_TYPES_EN.title,
      items: [...TEL_AVIV_PILOT_BUSINESS_TYPES_EN.items],
    },
    localNationwide: {
      label: TEL_AVIV_PILOT_LOCAL_NATIONWIDE_EN.label,
      title: TEL_AVIV_PILOT_LOCAL_NATIONWIDE_EN.title,
      paragraphs: [...TEL_AVIV_PILOT_LOCAL_NATIONWIDE_EN.paragraphs],
      examples: [...TEL_AVIV_PILOT_LOCAL_NATIONWIDE_EN.examples],
      editorialImageAlt: "Digital marketing strategy across Israel",
    },
    process: {
      label: TEL_AVIV_PILOT_PROCESS_EN.label,
      title: TEL_AVIV_PILOT_PROCESS_EN.title,
      steps: [...TEL_AVIV_PILOT_PROCESS_EN.steps],
    },
    faqTitle: TEL_AVIV_PILOT_FAQ_TITLE_EN,
    faq: [...TEL_AVIV_PILOT_FAQ_EN],
    contact: {
      title: TEL_AVIV_PILOT_CONTACT_EN.title,
      intro: TEL_AVIV_PILOT_CONTACT_EN.intro,
      submitLabel: TEL_AVIV_PILOT_CONTACT_EN.submitLabel,
    },
    finalCta: {
      title: TEL_AVIV_PILOT_FINAL_CTA_EN.title,
      body: TEL_AVIV_PILOT_FINAL_CTA_EN.body,
    },
    schema: {
      serviceName: "Digital marketing in Tel Aviv",
      areaServedCity: "Tel Aviv",
      includeCountry: true,
    },
    pageClassSuffix: "tel-aviv-pilot",
    geography: { primaryRegionId: "center" },
  };
}