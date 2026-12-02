import type { PilotIconName } from "@/components/locations/pilot/PilotIcon";
import type { PrimaryRegionId } from "../location-geography";

export type PilotFaqItem = { q: string; a: string };

export type PilotServiceCard = {
  title: string;
  text: string;
  href: string;
  icon: PilotIconName;
};

export type PilotBusinessTypeCard = {
  title: string;
  text: string;
  icon: PilotIconName;
};

export type LocationPilotPageContent = {
  seo: { title: string; description: string };
  hero: {
    badge: string;
    h1: string;
    lead: string;
    subLead: string;
    perkLine: string;
    primaryCta: string;
  };
  breadcrumbCurrent: string;
  services: {
    label: string;
    title: string;
    intro: string;
    cards: PilotServiceCard[];
  };
  value: {
    title: string;
    leadParagraph: string;
    tagline: string;
    pricingHref: string;
    pricingCta: string;
    benefitCards: {
      shortTitle: string;
      text: string;
      icon: PilotIconName;
    }[];
  };
  businessTypes: {
    title: string;
    items: PilotBusinessTypeCard[];
  };
  localNationwide: {
    label: string;
    title: string;
    paragraphs: string[];
    examples: { title: string; text: string }[];
    editorialImageAlt: string;
  };
  process: {
    label: string;
    title: string;
    steps: { title: string; text: string }[];
  };
  faqTitle: string;
  faq: PilotFaqItem[];
  contact: {
    title: string;
    intro: string;
    submitLabel: string;
  };
  finalCta: { title: string; body: string };
  schema: {
    serviceName: string;
    areaServedCity: string;
    /** Optional secondary area label (e.g. country-wide already added in builder). */
    includeCountry: boolean;
  };
  pageClassSuffix?: "tel-aviv-pilot";
  /** Logical geography for schema / future breadcrumbs — does not change URLs. */
  geography?: {
    primaryRegionId: PrimaryRegionId;
    subRegionId?: "krayot";
  };
};