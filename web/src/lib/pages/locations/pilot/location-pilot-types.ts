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

export type PilotRegionCityLink = {
  href: string;
  label: string;
  description?: string;
};

export type LocationPilotPageContent = {
  pageKind?: "city" | "region";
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
  /** Region pages: city links in the dedicated section (replaces nearby cities). */
  regionCities?: {
    title: string;
    intro: string;
    cities: PilotRegionCityLink[];
  };
  schema: {
    serviceName: string;
    /** City pilots */
    areaServedCity?: string;
    /** Region / sub-region pilots */
    areaServedRegion?: string;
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