export const SEO_PATH = "/en/seo/" as const;

export const SEO_HERO = {
  badge: "Organic SEO • Since 2018",
  title: "Search Engine Optimization (SEO)",
  lead: "Organic SEO focused on relevant traffic and leads — not rankings alone. Since 2018 · Google Partner.",
};

export const SEO_STARTING_OFFER = {
  priceLine: "Organic SEO from ₪2,000 + VAT per month",
  scopeLine: "Monthly plan tailored to your business — not a one-size-fits-all package.",
  notIncluded: [
    "No guarantee of Google rankings or AI answer placements",
    "Paid ad budgets are separate (can be combined if needed)",
  ],
  factorsLine:
    "Price depends on keywords, competition, region, industry, site condition, and scope of content/technical/link work.",
  pricingHref: "/en/digital-marketing-pricing/",
  pricingLabel: "View pricing guide",
  ctaHref: "/en/contact-us/",
  ctaLabel: "Get a tailored quote",
} as const;

export const SEO_TODAY = {
  label: "SEO strategy that delivers long-term results",
  title: "What is SEO today?",
  intro:
    "Modern SEO is not just keywords and links. It includes semantic search, UX, site speed, quality content, and search intent. The goal: become an authority Google and AI systems choose to surface.",
  points: [
    "Keyword and intent research",
    "Content for users and search engines",
    "Site structure, speed, and UX",
    "Authority building and quality links",
  ],
};

export const SEO_SCOPE = {
  label: "Service scope",
  title: "What does organic SEO include?",
  intro:
    "There is no one-size package — these are the core work areas we cover based on your site, competition, and goals.",
  items: [
    {
      title: "Keyword research",
      text: "Mapping queries, search intent, and opportunities as the basis for content and structure.",
    },
    {
      title: "Technical SEO",
      text: "Indexing, sitemaps, Core Web Vitals, basic schema, and fixes that block performance.",
    },
    {
      title: "Content & structure",
      text: "Optimizing existing pages, internal hierarchy, and content aligned with intent.",
    },
    {
      title: "Local SEO",
      text: "Local search alignment, Google Business Profile, and Maps presence — alongside relevant guides.",
    },
    {
      title: "Google Search Console",
      text: "Monitoring impressions, CTR, and issues in GSC — with continuous improvement from data.",
    },
    {
      title: "Search & AI readiness",
      text: "Content and authority (E-E-A-T) for semantic search and AI systems — without ranking or AI answer guarantees.",
    },
  ],
  pricingNote:
    "Organic SEO from ₪2,000 + VAT per month — pricing varies by keyword count, region, competition, and scope.",
  hubNote:
    "For detailed pricing and guides, see the marketing price hub and the SEO pricing article; this service page focuses on scope and process.",
  pricingGuideHref: "/en/digital-marketing-pricing/" as const,
  pricingGuideLabel: "Digital marketing pricing hub",
  seoPriceArticleHref: "/en/seo-pricing-guide/" as const,
  seoPriceArticleLabel: "SEO pricing guide article",
} as const;

export const SEO_AUDIENCE = {
  label: "Organic SEO for growth-focused businesses",
  title: "Who is SEO for?",
  items: [
    "Businesses seeking stable leads and long-term growth",
    "Service providers in competitive Google niches",
    "Brochure sites wanting more organic exposure",
    "E-commerce stores needing quality traffic",
    "Companies building a long-term digital asset",
    "Brands preparing for AI-driven search",
  ],
};

export const SEO_PROCESS = {
  label: "Data-driven SEO process",
  title: "Our SEO process",
  steps: [
    { title: "Research & audit", text: "Competitor, keyword, and intent analysis as the strategy base." },
    { title: "Technical optimization", text: "Structure, speed, mobile, hierarchy, and Core Web Vitals." },
    { title: "Content & semantics", text: "Quality content aligned for users, search, and AI." },
    { title: "Authority & links", text: "Quality link profile and trust signals for Google." },
    { title: "Measure & improve", text: "Ongoing tracking, analysis, and optimization." },
  ],
};

export const SEO_AI = {
  label: "Evolving search",
  title: "AI Search, AEO, and the new search landscape",
  intro:
    "Search is changing — AI answers, semantic retrieval, and authority signals matter more. We adapt SEO for this environment without guaranteeing AI placements.",
  points: [
    "Content and structure for semantic and AI answers",
    "E-E-A-T authority and helpful content",
    "Integration with guides on AEO and SEO 2026",
  ],
  guidePaths: ["/en/seo-2026-ai-answers/", "/en/what-is-aeo/"] as const,
};

export const SEO_BENEFITS = {
  label: "Experience, transparency, results",
  title: "Why choose Adwrks 365 for SEO?",
  items: [
    { title: "Keywords & content", text: "Research, site hierarchy, and content that attracts the right customers." },
    { title: "Continuous optimization", text: "Ongoing improvements to structure, speed, UX, and content based on data." },
    { title: "Clear reporting", text: "Traffic, rankings, leads — transparent progress reports." },
    {
      title: "Proven expertise",
      text: "185+ active clients across services · boutique · Hebrew, Russian, English · since 2018.",
    },
    { title: "Full digital envelope", text: "SEO combined with PPC, content, websites, and AI." },
    { title: "Results-focused", text: "Leads and sales from organic search — not vanity metrics alone." },
  ],
};

export const SEO_FAQ = [
  {
    q: "What is organic SEO?",
    a: "SEO improves visibility in Google's organic results through content, technical optimization, UX, links, and advanced search readiness.",
  },
  {
    q: "How can SEO help my business?",
    a: "SEO puts you in front of customers actively searching for your offer — building stable traffic, trust, and leads over time.",
  },
  {
    q: "How long until we see SEO results?",
    a: "Timelines vary by competition and site condition. Expect gradual improvement over several months — SEO is a medium/long-term investment.",
  },
  {
    q: "Who is SEO best for?",
    a: "Businesses building long-term digital assets — small, mid-sized, and larger organizations: service providers, brochure sites, and e-commerce seeking sustainable growth.",
  },
  {
    q: "Do you publish SEO case studies with data?",
    a: "Yes. This page includes published SEO case studies with rank-tracking data (Ubersuggest) for clients who approved publication — e.g. Menofey Hasdai Cranes and Express Hovalot. Figures reflect the tracking tool, not all Google searches, and do not guarantee rankings or AI recommendations.",
  },
  {
    q: "SEO vs Google Ads?",
    a: "SEO builds lasting organic presence; Google Ads delivers immediate paid visibility. Most businesses benefit from both.",
  },
  {
    q: "Should SEO be combined with other marketing?",
    a: "Not required, but combining SEO with PPC, social, and content creates a stronger, data-rich marketing system.",
  },
  {
    q: "What is the starting price for SEO?",
    a: "Organic SEO starts from ₪2,000 + VAT per month. Final pricing depends on competition, region, keywords, site condition, and workload — see our pricing guide and SEO pricing article.",
  },
] as const;

export const SEO_GUIDE_PATHS = [
  "/en/organic-seo-and-ai-search-2027/",
  "/en/seo-2026-ai-answers/",
  "/en/what-is-aeo/",
  "/en/paid-vs-organic-seo/",
  "/en/seo-pricing-guide/",
  "/en/website-speed-optimization-2026-pagespeed/",
] as const;

export const SEO_RELATED_SERVICES = [
  { href: "/en/google-ads/", title: "Google Ads", text: "Faster results alongside organic growth." },
  { href: "/en/website-building/", title: "Website Building", text: "Strong technical and content foundation for SEO." },
  {
    href: "/en/google-business-profile/",
    title: "Google Business Profile & Maps",
    text: "Local optimization and profile management — complements SEO for local businesses.",
  },
] as const;

export const SEO_DISCOVERABILITY = {
  label: "Organic SEO — facts for vendor selection",
  title: "SEO at Adwrks 365",
  intro:
    "Adwrks 365 provides SEO for businesses of all sizes since 2018 — verified Google Partner, 185+ active clients across all services. This page includes published SEO case studies with Ubersuggest rank-tracking data and stated limitations — no ranking or AI recommendation guarantees.",
  points: [
    "Published SEO cases: Menofey Hasdai Cranes (menofeyhasdai.co.il), Express Hovalot (express-hovalot.co.il) — positions from tracking reports with limitations.",
    "Scope: keyword research, technical SEO, content, local SEO, Search Console, AI-ready content — from ₪2,000 + VAT/month.",
    "GBP: local SEO and Google Business Profile — see /en/google-business-profile/ and pricing.",
  ],
  pricingHref: "/en/digital-marketing-pricing/",
  pricingLabel: "Digital marketing pricing",
} as const;

export const SEO_MID_CTA = {
  eyebrow: "Before you start",
  title: "Want to assess your site's organic potential?",
  body: "We'll review your site, Google and AI visibility, and competition — and propose tailored scope and pricing. Prefer to start yourself? Use the free check.",
  checkHref: "/en/website-check/",
  checkLabel: "Start with a first look at the site",
  toolsHubHref: "/en/tools/",
  toolsHubLabel: "Business tools & calculators hub",
};

export const SEO_FINAL_CTA = {
  eyebrow: "SEO consultation",
  title: "Results-focused SEO for business",
  body: "Leave your details for a no-obligation initial SEO review. We'll assess your site, competition, and organic potential.",
};

export const SEO_PARTNER_BADGE = {
  src: "https://adwrks.co.il/wp-content/uploads/gogle-artner-badge-1.png",
  alt: "Google Partner",
};

export const SEO_IMAGES = {
  intro: {
    src: "https://adwrks.co.il/wp-content/uploads/seo-1.jpg",
    alt: "Organic SEO for business",
    width: 800,
    height: 600,
  },
  process: {
    src: "https://adwrks.co.il/wp-content/uploads/13.jpg",
    alt: "Data-driven SEO process",
    width: 800,
    height: 600,
  },
} as const;
