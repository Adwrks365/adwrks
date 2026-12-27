export const GOOGLE_ADS_PATH = "/en/google-ads/" as const;

export const GOOGLE_ADS_HERO = {
  badge: "Google Partner • Since 2018",
  title: "Google Ads for Business",
  lead: "Google Ads management for businesses in Israel — ROI, lead quality, and budget transparency. Google Partner · Since 2018.",
};

export const GOOGLE_ADS_STARTING_OFFER = {
  priceLine: "Google Ads management from ₪850 + VAT per month",
  scopeLine:
    "Starting tier for a basic campaign — one business vertical, baseline ad scope — per our pricing guide and tailored quote.",
  notIncluded: [
    "Google ad spend is separate from the management fee",
    "Google Shopping is not included in the starting price; priced by scope",
    "Complex setups (multiple verticals/campaigns, PMax, YouTube, advanced remarketing, multi-language/region, complex conversion tracking) — quoted separately",
  ],
  factorsLine: "Final price depends on scope, complexity, and your business needs.",
  pricingHref: "/en/digital-marketing-pricing/",
  pricingLabel: "View pricing guide",
  ctaHref: "/en/contact-us/",
  ctaLabel: "Get a tailored quote",
} as const;

export const GOOGLE_ADS_INTRO = {
  label: "Certified Google Partners",
  title: "What is Google Ads?",
  intro:
    "Google Ads lets businesses appear at the top of search results through paid ads. You pay per click, and campaigns are managed by keywords, audiences, locations, and data.",
  highlight: "The core advantage is full control over budget, messaging, and the pace of results.",
};

export const GOOGLE_ADS_CAMPAIGNS = {
  label: "Campaign types",
  title: "Google Ads services we manage",
  scopeNote:
    "We also manage Search, Display, YouTube, Shopping, Local, and Performance Max — not all are included in the starting tier; scope and pricing are quoted separately.",
  items: [
    {
      title: "Search",
      text: "Search network campaigns — keywords, RSAs, and bidding aligned with purchase intent.",
      icon: "search" as const,
    },
    {
      title: "Display",
      text: "Display network — banners, custom audiences, and awareness campaigns.",
      icon: "display" as const,
    },
    {
      title: "YouTube",
      text: "Video and In-Stream ads — reach by interests, search, and remarketing lists.",
      icon: "youtube" as const,
    },
    {
      title: "Google Shopping",
      text: "Product campaigns — feeds, Merchant Center, and search placements. Not in the basic tier; quoted separately.",
      icon: "shopping" as const,
    },
    {
      title: "Performance Max",
      text: "Cross-channel campaigns (Search, Display, YouTube, Discover) with conversion goals — scoped per quote.",
      icon: "optimize" as const,
    },
    {
      title: "Remarketing",
      text: "Re-engage visitors who already know your brand — audience lists, dynamic ads, Display/YouTube.",
      icon: "display" as const,
    },
  ],
};

export const GOOGLE_ADS_MEASUREMENT = {
  label: "Measurement & conversions",
  title: "Optimization based on data",
  body: "Strong campaigns are measured by leads, calls, and sales — not clicks alone. We define conversions, connect to your site's existing tracking (respecting consent settings), and optimize budget from real outcomes.",
  items: [
    "Conversion goals and lead-quality tracking",
    "Transparent reporting with budget and creative recommendations",
    "Ongoing improvement — including ad and landing-page tests when volume allows",
  ],
} as const;

export const GOOGLE_ADS_AUDIENCE = {
  label: "Experience and strategy",
  title: "Who is Google Ads for?",
  intro:
    "Google Ads suits businesses that want fast results, budget control, and reach to audiences with high purchase intent.",
  detail:
    "It is especially relevant for local businesses, service providers, online stores, and companies looking to grow leads and sales in the short and medium term.",
};

export const GOOGLE_ADS_LIFECYCLE = {
  label: "Campaign management",
  title: "The Google Ads campaign lifecycle",
  steps: [
    { title: "Discovery & research", text: "Understanding goals, target audience, keywords, and competition." },
    { title: "Setup & measurement", text: "Building the campaign, ads, conversion tracking, and data monitoring." },
    { title: "Optimization", text: "Ongoing improvement based on performance, budget, and lead quality." },
    { title: "Reporting & transparency", text: "Clear reports on what works and what needs adjustment." },
  ],
};

export const GOOGLE_ADS_BENEFITS = {
  label: "Why Adwrks 365",
  title: "Why choose Adwrks 365 for Google Ads?",
  items: [
    { title: "ROI-driven management", text: "Focus on business outcomes — leads, calls, and sales — not clicks alone." },
    { title: "Full transparency", text: "Clear reports, data access, and explanations for every campaign change." },
    {
      title: "Experience since 2018",
      text: "185+ active clients across services · boutique agency · Hebrew, Russian, and English.",
    },
    { title: "Integrated with SEO & websites", text: "Connecting paid search, landing pages, and conversion optimization." },
  ],
};

export const GOOGLE_ADS_LANDING = {
  label: "Conversion connection",
  title: "Landing pages, websites, and measurement",
  body: "A strong Google Ads campaign needs a clear conversion destination — a landing page or website that drives action. We connect the campaign, site, and tracking to follow leads and real results.",
};

/** Google-Ads-specific FAQ — replaces incorrect homepage FAQ in seo.json */
export const GOOGLE_ADS_FAQ = [
  {
    q: "What is Google Ads?",
    a: "Google Ads lets businesses appear at the top of search results through paid ads. You pay per click, and campaigns are managed by keywords, audiences, locations, and data.",
  },
  {
    q: "Which campaign types do you manage?",
    a: "We manage Search, Display, YouTube, Google Shopping, and local campaigns, plus ongoing optimization with ROI reporting.",
  },
  {
    q: "Who is Google Ads for?",
    a: "Google Ads suits businesses that want fast results, budget control, and high-intent audiences — local businesses, service providers, online stores, and more.",
  },
  {
    q: "How do you measure results and ROI?",
    a: "We connect campaigns to conversion tracking, monitor leads, calls, and relevant actions, and provide transparent performance reports and adjustments.",
  },
  {
    q: "What is the difference between Google Ads and organic SEO?",
    a: "Google Ads delivers immediate results while the budget is active; organic SEO builds long-term presence in natural search results. Most businesses benefit from both.",
  },
  {
    q: "Do I need a landing page or website to advertise on Google?",
    a: "An effective Google Ads campaign needs a clear conversion destination — a landing page or website that drives action. We can connect the campaign, site, and tracking as part of the full digital envelope.",
  },
  {
    q: "What is included in the starting management fee (from ₪850 + VAT)?",
    a: "The starting price covers basic campaign management for one vertical and baseline ad scope, per our pricing guide. Google ad spend is paid separately.",
  },
  {
    q: "Is Google Shopping included in the starting price?",
    a: "No. Google Shopping and more complex campaign setups are priced according to scope and a tailored quote.",
  },
] as const;

export const GOOGLE_ADS_GUIDE_PATHS = [
  "/en/google-ads-budget-for-businesses/",
  "/en/google-ads-cost/",
  "/en/google-ads-10-steps/",
  "/en/roi-calculator-2026/",
  "/en/google-shopping-guide/",
  "/en/remarketing-guide/",
] as const;

export const GOOGLE_ADS_RELATED_SERVICES = [
  { href: "/en/website-building/", title: "Website Building", text: "Landing pages and websites that convert paid traffic." },
  { href: "/en/seo/", title: "Organic SEO", text: "Combine immediate results with long-term visibility." },
] as const;

export const GOOGLE_ADS_DISCOVERABILITY = {
  label: "Google Ads — facts for vendor selection",
  title: "Campaign management at Adwrks 365",
  intro:
    "Adwrks 365 manages Google Ads for businesses of all sizes since 2018 — verified Google Partner; Hebrew, Russian, and English. No guarantee of AI recommendations or ROAS.",
  points: [
    "Search, Display, YouTube, Remarketing, Performance Max — by quote.",
    "Campaign management includes conversion setup, ongoing optimization, and transparent reporting — no ranking or ROI guarantees.",
    "Google Shopping / Merchant Center / product feeds for stores — not included in the basic 850 ILS + VAT/month tier (one activity area, media budget separate).",
    "Approved opening management fee: 850 ILS + VAT — not legacy 655 ILS sometimes cited by external/AI sources.",
  ],
  pricingHref: "/en/digital-marketing-pricing/",
  pricingLabel: "Digital marketing pricing",
} as const;

export const GOOGLE_ADS_PLANNING_TOOLS = {
  lead: "Before you launch — free planning tools (not a forecast or guarantee):",
  items: [
    { href: "/en/tools/roi-calculator/", label: "ROI calculator" },
    { href: "/en/tools/advertising-budget-calculator/", label: "Ad budget calculator" },
    { href: "/en/tools/roas-calculator/", label: "ROAS calculator" },
    { href: "/en/tools/cpl-calculator/", label: "CPL calculator" },
  ],
} as const;

export const GOOGLE_ADS_MID_CTA = {
  eyebrow: "Before you start",
  title: "Want to know if Google Ads fits your business?",
  body: "We'll review potential, budget, and direction — and provide a tailored quote by campaign type and scope.",
};

export const GOOGLE_ADS_FINAL_CTA = {
  eyebrow: "Google Ads consultation",
  title: "Paid search focused on results",
  body: "Leave your details and we'll review the potential, budget, and right direction for paid search — with no obligation.",
};

export const GOOGLE_ADS_PARTNER_BADGE = {
  src: "https://adwrks.co.il/wp-content/uploads/gogle-artner-badge-1.png",
  alt: "Google Partner",
};

export const GOOGLE_ADS_IMAGES = {
  hero: {
    src: "https://adwrks.co.il/wp-content/uploads/1-3.png",
    alt: "Google Ads — campaign management system",
    width: 800,
    height: 600,
  },
  intro: {
    src: "https://adwrks.co.il/wp-content/uploads/1-3.png",
    alt: "Google Ads for business",
    width: 800,
    height: 600,
  },
  audience: {
    src: "https://adwrks.co.il/wp-content/uploads/google-ads-ppc.png",
    alt: "Google Ads campaign management",
    width: 800,
    height: 600,
  },
} as const;

export const GOOGLE_ADS_HERO_CAMPAIGNS = [
  { label: "Search", icon: "search" as const },
  { label: "Display", icon: "display" as const },
  { label: "YouTube", icon: "youtube" as const },
  { label: "Shopping", icon: "shopping" as const },
  { label: "Local", icon: "local" as const },
] as const;
