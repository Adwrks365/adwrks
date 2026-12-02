import type { LocationPilotPageContent } from "./location-pilot-types";
import {
  LOCATION_PILOT_SERVICE_CARDS,
  LOCATION_PILOT_VALUE_SHELL,
} from "./location-pilot-shared-en";
import {
  TEL_AVIV_PILOT_CONTACT,
  TEL_AVIV_PILOT_FINAL_CTA,
  TEL_AVIV_PILOT_PROCESS,
  TEL_AVIV_PILOT_VALUE,
} from "./tel-aviv-pilot-en";

const PILOT_HERO_SHARED_EN = {
  subLead:
    "We build a stable digital presence and make marketing decisions based on data — aligned with your budget and goals.",
  perkLine: "Personal guidance | Full transparency | Nationwide service | No long-term lock-in (per terms)",
  primaryCta: "Get a marketing consultation",
} as const;

export { PILOT_HERO_SHARED_EN };

type SharedSlice = "value" | "process" | "contact" | "finalCta";

export type PilotLocalEn = Omit<LocationPilotPageContent, SharedSlice | "hero" | "services" | "businessTypes"> & {
  hero: Omit<LocationPilotPageContent["hero"], keyof typeof PILOT_HERO_SHARED_EN> &
    Partial<typeof PILOT_HERO_SHARED_EN>;
  services: Omit<LocationPilotPageContent["services"], "label" | "cards"> &
    Partial<Pick<LocationPilotPageContent["services"], "label">>;
  businessTypes: Pick<LocationPilotPageContent["businessTypes"], "items"> &
    Partial<Pick<LocationPilotPageContent["businessTypes"], "title">>;
};

export function assemblePilotPageContentEn(local: PilotLocalEn): LocationPilotPageContent {
  return {
    ...local,
    hero: { ...PILOT_HERO_SHARED_EN, ...local.hero },
    services: {
      label: local.services.label ?? "Services",
      title: local.services.title,
      intro: local.services.intro,
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: local.businessTypes.title ?? "Solutions by business type",
      items: [...local.businessTypes.items],
    },
    value: {
      title: LOCATION_PILOT_VALUE_SHELL.title,
      leadParagraph: LOCATION_PILOT_VALUE_SHELL.leadParagraph,
      tagline: LOCATION_PILOT_VALUE_SHELL.tagline,
      pricingHref: LOCATION_PILOT_VALUE_SHELL.pricingHref,
      pricingCta: LOCATION_PILOT_VALUE_SHELL.pricingCta,
      benefitCards: [...TEL_AVIV_PILOT_VALUE.benefitCards],
    },
    process: {
      label: TEL_AVIV_PILOT_PROCESS.label,
      title: TEL_AVIV_PILOT_PROCESS.title,
      steps: [...TEL_AVIV_PILOT_PROCESS.steps],
    },
    contact: {
      title: TEL_AVIV_PILOT_CONTACT.title,
      intro: TEL_AVIV_PILOT_CONTACT.intro,
      submitLabel: TEL_AVIV_PILOT_CONTACT.submitLabel,
    },
    finalCta: {
      title: TEL_AVIV_PILOT_FINAL_CTA.title,
      body: TEL_AVIV_PILOT_FINAL_CTA.body,
    },
  };
}