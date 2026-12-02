/** Tel Aviv location page pilot (EN) — shared agency copy vs local Tel Aviv copy. */

import type { PilotIconName } from "@/components/locations/pilot/PilotIcon";

export const TEL_AVIV_PILOT_ENABLED = true;

export const TEL_AVIV_PILOT_SEO = {
  title: "Digital marketing in Tel Aviv | PPC, SEO & growth — ADWRKS 365",
  description:
    "PPC, SEO, social, and websites for businesses in Tel Aviv and nationwide. Personal guidance, measurement, and fair pricing. Request a consultation.",
} as const;

export const TEL_AVIV_PILOT_HERO = {
  badge: "Tel Aviv • Marketing agency",
  h1: "Digital marketing in Tel Aviv — growth for businesses that want to scale",
  lead:
    "ADWRKS 365 supports businesses in Tel Aviv and across Israel with Google and social advertising, organic search, and websites — to increase reach, improve lead quality, and get more from your ad budget, with personal guidance and clear measurement.",
  subLead:
    "We build a stable digital presence over time and make marketing decisions based on data — aligned with your budget and business goals.",
  perkLine: "Personal guidance | Full transparency | Nationwide service | No long-term lock-in (per terms)",
  primaryCta: "Get a marketing consultation",
  siteCheckCta: "Check your website",
  phoneCta: "Call us",
} as const;

export type PilotServiceCard = {
  title: string;
  text: string;
  href: string;
  icon: PilotIconName;
};

export const TEL_AVIV_PILOT_SERVICES = {
  label: "Services",
  title: "Advertising and SEO for businesses in Tel Aviv",
  intro:
    "Whether you serve locally, sell nationwide, or run an online store — we build a channel mix suited to your audience, competition, and goals so you reach the right prospects in the right places.",
  cards: [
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
  ] satisfies PilotServiceCard[],
} as const;

export const TEL_AVIV_PILOT_VALUE = {
  title: "Professional marketing. Fair pricing. More value for your business.",
  paragraphs: [
    "At ADWRKS 365 we believe professional digital marketing should be accessible to businesses of every size. We combine experience, modern tools, personal guidance, and competitive pricing so you get more from your marketing budget — without compromising service quality.",
    "Our digital operating model lets us deliver professional, efficient marketing to businesses across Israel — without depending on geography.",
  ],
  tagline: "We invest in your growth — not in unnecessary overhead.",
  benefitCards: [
    { shortTitle: "Strategy built for you", text: "A plan matched to your business and budget.", icon: "target" as PilotIconName },
    { shortTitle: "Hands-on guidance", text: "Direct communication and a dedicated contact.", icon: "headset" as PilotIconName },
    { shortTitle: "Fair, competitive rates", text: "Transparent pricing with no surprise fees.", icon: "wallet" as PilotIconName },
    { shortTitle: "Transparency & measurement", text: "Clear reporting and performance tracking.", icon: "chart" as PilotIconName },
    { shortTitle: "Full digital stack", text: "End-to-end digital marketing support.", icon: "layers" as PilotIconName },
    {
      shortTitle: "Flexibility without long contracts",
      text: "No long-term lock-in, per service terms.",
      icon: "calendar" as PilotIconName,
    },
  ],
  pricingHref: "/en/digital-marketing-pricing/",
  pricingCta: "View pricing",
} as const;

export const TEL_AVIV_PILOT_BUSINESS_TYPES = {
  title: "Solutions by business type",
  items: [
    {
      title: "Local businesses",
      text: "Leads and visibility in your service area — with the right geo targeting in Greater Tel Aviv.",
      icon: "local" as PilotIconName,
    },
    {
      title: "Companies & service providers",
      text: "Client acquisition and a professional presence, including B2B in competitive categories.",
      icon: "company" as PilotIconName,
    },
    {
      title: "Online stores",
      text: "Better ads, conversions, and sales on your site.",
      icon: "store" as PilotIconName,
    },
    {
      title: "Trades & professionals",
      text: "Show up when people search — paid and local.",
      icon: "pro" as PilotIconName,
    },
    {
      title: "New businesses",
      text: "Initial digital setup and measurable presence from day one.",
      icon: "new" as PilotIconName,
    },
    {
      title: "Established businesses",
      text: "Optimize campaigns, SEO, and marketing spend.",
      icon: "growth" as PilotIconName,
    },
  ],
} as const;

export const TEL_AVIV_PILOT_LOCAL_NATIONWIDE = {
  label: "Tel Aviv & Gush Dan",
  title: "Your business in Tel Aviv — your customers across Israel",
  paragraphs: [
    "Whether you want customers in Tel Aviv and Gush Dan or you serve the whole country, we build strategy around your service areas, audience, and goals.",
    "Through targeted ads, SEO, messaging, and ongoing measurement, we help you reach the audiences that matter.",
    "Service is fully online — remote meetings, direct communication, and continuous guidance with no need to visit an office.",
  ],
  examples: [
    {
      title: "Marketing for local businesses",
      text: "Focus on customers in Tel Aviv and nearby cities.",
    },
    {
      title: "Nationwide marketing",
      text: "A channel mix that reaches customers across Israel.",
    },
  ],
} as const;

export const TEL_AVIV_PILOT_PROCESS = {
  label: "Process",
  title: "How do we start marketing your business?",
  steps: [
    {
      title: "Discovery",
      text: "Understand your services, audience, competition, and goals.",
    },
    {
      title: "Strategy",
      text: "Choose channels and define budget.",
    },
    {
      title: "Launch & manage",
      text: "Implementation, campaigns, and measurement.",
    },
    {
      title: "Optimize",
      text: "Improve based on data — not vanity metrics.",
    },
  ],
} as const;

export const TEL_AVIV_PILOT_SITE_CHECK = {
  title: "Is your website ready to bring new customers?",
  body: "See what works on your site, what to improve, and what might block visibility and inquiries.",
  cta: "Start a free site check",
  href: "/en/website-check/",
} as const;

export const TEL_AVIV_PILOT_CONTACT = {
  title: "Let's talk about growing your business",
  intro: "Share your details and we will follow up on goals, needs, and budget — no obligation.",
  submitLabel: "I want a marketing consultation",
} as const;

export const TEL_AVIV_PILOT_TRUST = {
  since: "Since 2018",
  clients: "185+ active clients",
  nationwide: "Nationwide service",
  experience: "Experience across industries",
} as const;

export const TEL_AVIV_PILOT_TESTIMONIALS = {
  title: "What clients say",
  moreHref: "/en/power-of-reviews/",
  moreLabel: "More reviews and case studies",
} as const;

export const TEL_AVIV_PILOT_POPUP = {
  headline: "Let's build a marketing plan that fits your business",
  description:
    "Tell us about your business and we will suggest professional marketing options aligned with your goals and budget.",
  ctaLabel: "Get a consultation",
} as const;

export const TEL_AVIV_PILOT_FINAL_CTA = {
  title: "Build a marketing plan that fits your business and budget",
  body: "Tell us about your business and we will explore which marketing options match your goals.",
} as const;

export const TEL_AVIV_PILOT_FAQ_TITLE = "FAQ — digital marketing in Tel Aviv";

export const TEL_AVIV_PILOT_FAQ: { q: string; a: string }[] = [
  {
    q: "How much does digital marketing cost for a Tel Aviv business?",
    a: "There is no single price — it depends on industry, competition, channels, and goals. In discovery we define a budget range and separate management fees from ad spend. See our pricing page for orientation.",
  },
  {
    q: "How do you choose a digital marketing agency in Tel Aviv?",
    a: "Look for measurement, reporting transparency, and fit with your service radius. Searching «in Tel Aviv» often means proximity or comparison — your customers may not all be in the city.",
  },
  {
    q: "Can we work fully remotely without office visits?",
    a: "Yes. Strategy, execution, reporting, and calls are online. Video meetings when needed.",
  },
  {
    q: "Do you serve businesses outside Tel Aviv?",
    a: "Yes — nationwide. Campaigns and messaging follow your service areas: local in Gush Dan, regional, or national.",
  },
  {
    q: "What is the difference between SEO and Google Ads?",
    a: "Paid search brings traffic faster per click. Organic SEO builds a long-term asset — the channels complement each other when leads are measured.",
  },
  {
    q: "What ad budget suits a small business?",
    a: "It depends on competition in Gush Dan. Often we start with a focused test and measurement — no fixed number for everyone.",
  },
  {
    q: "How soon can we see results?",
    a: "Ads can bring inquiries within days. SEO typically takes weeks to months by competition. No guaranteed timeline.",
  },
  {
    q: "Can you combine Google and social advertising?",
    a: "Yes, when it fits the audience. Each channel gets its own goal and measurement.",
  },
  {
    q: "Do you support AI-assisted search (AEO / GEO)?",
    a: "Yes — content, structure, and authority within what your site supports. No guarantee of AI Overviews; see our AEO/GEO guide.",
  },
  {
    q: "Is there a minimum contract term?",
    a: "Terms depend on scope and agreement — we clarify on the call. We do not push packages that do not fit.",
  },
];