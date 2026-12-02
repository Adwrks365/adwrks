/**
 * Shared pilot modules (agency-wide, EN). Mirrors location-pilot-shared-he without editing HE strings.
 */
export {
  TEL_AVIV_PILOT_VALUE,
  TEL_AVIV_PILOT_SERVICES,
  TEL_AVIV_PILOT_BUSINESS_TYPES,
  TEL_AVIV_PILOT_PROCESS,
  TEL_AVIV_PILOT_SITE_CHECK,
  TEL_AVIV_PILOT_TRUST,
  TEL_AVIV_PILOT_TESTIMONIALS,
  TEL_AVIV_PILOT_POPUP,
} from "./tel-aviv-pilot-en";

import type { PilotServiceCard } from "./location-pilot-types";

export const LOCATION_PILOT_SERVICE_CARDS = [
  {
    title: "Google Ads — paid search",
    text: "Campaigns for people actively searching for you now, with lead tracking and control over ad spend.",
    href: "/en/google-ads/",
    icon: "ads",
  },
  {
    title: "SEO — organic search",
    text: "Long-term visibility through technical SEO, content, and site structure.",
    href: "/en/seo/",
    icon: "seo",
  },
  {
    title: "AEO / GEO — AI-assisted search",
    text: "Stronger structure, content, and authority — without promises on AI placement.",
    href: "/en/seo-2026-ai-answers/",
    icon: "ai",
  },
  {
    title: "Meta — Facebook & Instagram",
    text: "Reach, leads, and brand campaigns on Meta, matched to audience and goal.",
    href: "/en/social-media-management/",
    icon: "social",
  },
  {
    title: "Websites & landing pages",
    text: "Fast, mobile-ready sites with UX and conversion in mind.",
    href: "/en/website-building/",
    icon: "web",
  },
  {
    title: "Analytics & optimization",
    text: "Track traffic, inquiries, and conversions — then improve performance continuously.",
    href: "/en/seo/",
    icon: "analytics",
  },
] as const satisfies readonly PilotServiceCard[];

export const LOCATION_PILOT_VALUE_SHELL = {
  title: "Professional marketing. Fair pricing. More value for your business.",
  leadParagraph:
    "At ADWRKS 365 we believe professional digital marketing should be accessible to businesses of every size. We combine experience, modern tools, personal guidance, and competitive pricing so you get more from your marketing budget — without compromising service quality.",
  tagline: "We invest in your growth — not in unnecessary overhead.",
  pricingHref: "/en/digital-marketing-pricing/",
  pricingCta: "View pricing",
} as const;