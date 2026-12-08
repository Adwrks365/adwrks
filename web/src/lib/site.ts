import type { Locale } from "@/i18n/routing";
import { serviceAreasNavItem } from "@/lib/pages/locations/nav";
import { liveToolsNavGroups } from "@/lib/tools/catalog";
import { TOOLS_HUB_EN_PATH, TOOLS_HUB_HE_PATH } from "@/lib/tools/paths";

/** Local migrated asset path under /public/wp-content/uploads. */
export function asset(path: string): string {
  return `/wp-content/uploads/${path.replace(/^\/+/, "")}`;
}

/** Central verified business data from migration audit / production site. */
export const SITE = {
  name: "Adwrks 365",
  legalName: "Adwrks 365",
  tagline: "סוכנות שיווק דיגיטלי",
  description:
    "סוכנות שיווק דיגיטלי - בניית אתרים, שיווק, קידום ופרסום באינטרנט",
  domain: "https://adwrks.co.il",
  locale: "he-IL",
  language: "he",
  dir: "rtl" as const,
  email: "info@adwrks.co.il",
  phone: "0795599449",
  phoneDisplay: "079-5599449",
  phoneTel: "tel:0795599449",
  address: {
    street: "מתכת 34",
    locality: "כרמיאל",
    region: "מחוז צפון",
    country: "ישראל",
    countryCode: "IL",
  },
  openingHours: [
    { day: "Sunday", hours: "09:00-17:00" },
    { day: "Monday", hours: "09:00-17:00" },
    { day: "Tuesday", hours: "09:00-17:00" },
    { day: "Wednesday", hours: "09:00-17:00" },
    { day: "Thursday", hours: "09:00-17:00" },
  ],
  social: {
    facebook: "https://www.facebook.com/adwrks365",
    instagram: "https://www.instagram.com/adwrks_365/",
    youtube: "https://www.youtube.com/channel/UCdJu6SGezKpWfL4lNnTbMsA",
  },
  whatsapp: "https://wa.me/972512402213",
  googleReviewsUrl: "https://g.page/r/CddogUmVq6U-EAE/review",
  facebookPageUrl: "https://www.facebook.com/927847237389026?ref=embed_page",
  googlePartnerUrl: "https://www.google.com/partners/agency?id=5451982519",
  /** Original square Google Partner card from the migrated media library. */
  googlePartnerBadge: asset("Partner-CMYK-.webp"),
  /** Clean Meta Business Partner badge (Phase 5I.4B). */
  metaPartnerBadge: asset("Meta-Badge.webp"),
  mapsUrl: "https://maps.app.goo.gl/8cHPmfAMpifZpQZi6",
  wazeUrl:
    "https://ul.waze.com/ul?place=ChIJaQLTBusxHBUR12iBSZWrpT4&ll=32.91810250%2C35.31301640&navigate=yes",
  navigateUrl:
    "https://www.google.com/maps/search/?api=1&query=Adwrks+365+%D7%A1%D7%95%D7%9B%D7%A0%D7%95%D7%AA+%D7%A9%D7%99%D7%95%D7%95%D7%A7+%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C%D7%99&query_place_id=ChIJaQLTBusxHBUR12iBSZWrpT4",
  logo: asset("cropped-logo-black-trans-140x47.webp"),
  logoFull: asset("logo-black-trans.png"),
  favicon32: asset("cropped-adwrks-white-32x32.webp"),
  favicon192: asset("cropped-adwrks-white-192x192.webp"),
  appleIcon: asset("cropped-adwrks-white-180x180.webp"),
  ogDefaultImage: asset("digital-marketing-agency.webp"),
  foundedNote: "מאז 2018",
  foundingYear: "2018",
  founders: [
    { he: "מיכאל וינר", en: "Michael Viner" },
    { he: "סרגיי לאונוב", en: "Sergey Leonov" },
  ],
  /** ISO 639-1 codes of languages the agency serves clients in. */
  serviceLanguages: ["he", "ru", "en"],
} as const;

export type NavAreaGroup = {
  id: string;
  label: string;
  regionHref?: string;
  /** Region page link label (first item in group). */
  regionPageLabel?: string;
  items: { label: string; href: string }[];
};

export type NavToolGroup = {
  id: string;
  label: string;
  items: { label: string; href: string }[];
};

export type NavItem = {
  label: string;
  href: string;
  children?: NavItem[];
  /** Parent opens/closes submenu only (no navigation). */
  parentMenuToggleOnly?: boolean;
  /** Multi-column service-area menu (regions → cities). */
  areaGroups?: NavAreaGroup[];
  /** Grouped business tools mega menu (live tools only). */
  toolGroups?: NavToolGroup[];
};

/** Primary navigation mirrored from live production header (verified Phase 3.2B). */
export const PRIMARY_NAV: NavItem[] = [
  { label: "דף הבית", href: "/" },
  {
    label: "שירותים",
    href: "/שירותי-שיווק-דיגיטלי/",
    children: [
      { label: "פרסום ממומן בגוגל (Google Ads)", href: "/google-ads/" },
      { label: "קידום אתרים אורגני (SEO)", href: "/seo/" },
      { label: "ניהול רשתות חברתיות", href: "/social-media-management/" },
      { label: "בניית אתרים", href: "/website-building/" },
      { label: "אחסון אתרים", href: "/hosting-plans/" },
      { label: "מחירון שיווק דיגיטלי", href: "/מחירון-שיווק-דיגיטלי/" },
    ],
  },
  { label: "מי אנחנו", href: "/about-us/" },
  {
    label: "מידע מקצועי",
    href: "/blog/",
    children: [
      { label: "שיווק דיגיטלי", href: "/digital-marketing/" },
      { label: "קידום ממומן", href: "/digital-marketing/ads/" },
      { label: "בניית אתרים", href: "/digital-marketing/websites/" },
      { label: "קידום אורגני", href: "/digital-marketing/seo/" },
    ],
  },
  {
    label: "כלי בדיקה",
    href: TOOLS_HUB_HE_PATH,
    parentMenuToggleOnly: true,
  },
  { label: "יצירת קשר", href: "/contact-us/" },
];

export const FOOTER_LEGAL_LINKS = [
  { label: "הצהרת נגישות", href: "/accessibility-statement/" },
  { label: "מדיניות פרטיות", href: "/privacy-policy/" },
  { label: "תקנון", href: "/terms-of-use/" },
] as const;

export const FOOTER_SERVICE_LINKS = PRIMARY_NAV.find((n) => n.children)?.children ?? [];

/** Social profiles for "עקבו אחרינו" — contact channels excluded. */
export const FOLLOW_SOCIAL = [
  { label: "Facebook", href: SITE.social.facebook },
  { label: "Instagram", href: SITE.social.instagram },
  { label: "YouTube", href: SITE.social.youtube },
] as const;

const FREE_TOOLS_PARENT_FLAG = (n: NavItem) => Boolean(n.parentMenuToggleOnly);

export const FOOTER_FREE_TOOL_LINKS = [
  { label: "לכל כלי הבדיקה והמחשבונים", href: TOOLS_HUB_HE_PATH },
  { label: "בדיקת נראות בגוגל וב-AI", href: "/בדיקת-אתר/" },
  { label: "בדיקת מהירות אתר", href: "/כלי-בדיקה/בדיקת-מהירות-אתר/" },
  { label: "מחשבון ROI", href: "/כלי-בדיקה/מחשבון-roi/" },
] as const;

export const FOOTER_FREE_TOOL_LINKS_EN = [
  { label: "All tools & calculators", href: TOOLS_HUB_EN_PATH },
  { label: "Visibility on Google and AI", href: "/en/website-check/" },
  { label: "Website speed test", href: "/en/tools/website-speed-test/" },
  { label: "ROI calculator", href: "/en/tools/roi-calculator/" },
] as const;

/** Top-level footer navigation (parent destinations; free tools listed separately). */
export const FOOTER_NAV_LINKS = PRIMARY_NAV.filter((n) => !FREE_TOOLS_PARENT_FLAG(n)).map(
  ({ label, href }) => ({ label, href }),
);

/** Footer brand column — owner-supplied copy, split for readable line length. */
export const FOOTER_BRAND = {
  heading: "Adwrks 365 – סוכנות שיווק דיגיטלי 360°",
  paragraphs: [
    "מאז 2018, אנו מלווים עסקים וחברות בכל רחבי הארץ להצלחה דיגיטלית ומקסום רווחיות.",
    "אנו מספקים פתרונות מקיפים הכוללים בניית אתרים, קידום אורגני (SEO), ניהול קמפיינים ממומנים (PPC) וניהול מדיה חברתית.",
    "אצלנו תיהנו משירות אישי ומקצועי בגובה העיניים, מחירים הוגנים ומומחיות ייחודית בשיווק למגזר הרוסי כערך מוסף לצמיחת העסק שלכם.",
  ],
} as const;

export const FOOTER_LOCATION_LINKS = [
  { label: "Google Maps", href: SITE.mapsUrl },
  { label: "Waze", href: SITE.wazeUrl },
  { label: "ניווט", href: SITE.navigateUrl },
] as const;

export const PRIMARY_NAV_EN: NavItem[] = [
  { label: "Home", href: "/en/" },
  {
    label: "Services",
    href: "/en/digital-marketing-services/",
    children: [
      { label: "Google Ads", href: "/en/google-ads/" },
      { label: "SEO", href: "/en/seo/" },
      { label: "Social Media", href: "/en/social-media-management/" },
      { label: "Website Building", href: "/en/website-building/" },
      { label: "Hosting", href: "/en/hosting-plans/" },
      { label: "Pricing", href: "/en/digital-marketing-pricing/" },
    ],
  },
  { label: "About", href: "/en/about-us/" },
  {
    label: "Insights",
    href: "/en/blog/",
    children: [
      { label: "Digital Marketing", href: "/en/digital-marketing/" },
      { label: "Paid Advertising", href: "/en/digital-marketing/ads/" },
      { label: "Website Building", href: "/en/digital-marketing/websites/" },
      { label: "Organic SEO", href: "/en/digital-marketing/seo/" },
    ],
  },
  {
    label: "Tools",
    href: TOOLS_HUB_EN_PATH,
    parentMenuToggleOnly: true,
  },
  { label: "Contact", href: "/en/contact-us/" },
];

export const FOOTER_LEGAL_LINKS_EN = [
  { label: "Accessibility", href: "/en/accessibility-statement/" },
  { label: "Privacy Policy", href: "/en/privacy-policy/" },
  { label: "Terms of Use", href: "/en/terms-of-use/" },
] as const;

export const FOOTER_BRAND_EN = {
  heading: "Adwrks 365 – 360° Digital Marketing Agency",
  paragraphs: [
    "Since 2018, we help businesses across Israel grow with measurable digital marketing.",
    "Our services include website building, organic SEO, paid campaigns (PPC), and social media management.",
    "Expect personal service, fair pricing, and expertise in marketing to Russian-speaking audiences as an added growth channel.",
  ],
} as const;

export type SiteConfig = {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  domain: string;
  locale: string;
  language: string;
  dir: "rtl" | "ltr";
  email: string;
  phone: string;
  phoneDisplay: string;
  phoneTel: string;
  address: (typeof SITE)["address"];
  openingHours: (typeof SITE)["openingHours"];
  social: (typeof SITE)["social"];
  whatsapp: string;
  googleReviewsUrl: string;
  facebookPageUrl: string;
  googlePartnerUrl: string;
  googlePartnerBadge: string;
  metaPartnerBadge: string;
  mapsUrl: string;
  wazeUrl: string;
  navigateUrl: string;
  logo: string;
  logoFull: string;
  favicon32: string;
  favicon192: string;
  appleIcon: string;
  ogDefaultImage: string;
  foundedNote: string;
  primaryNav: NavItem[];
  footerLegalLinks: readonly { label: string; href: string }[];
  footerBrand: { heading: string; paragraphs: readonly string[] };
  footerNavLinks: { label: string; href: string }[];
  footerServiceLinks: NavItem[];
  footerFreeToolLinks: readonly { label: string; href: string }[];
  footerFreeToolsHeading: string;
  footerLocationLinks: readonly { label: string; href: string }[];
};

function primaryNavWithToolGroups(nav: NavItem[], locale: Locale): NavItem[] {
  return nav.map((item) =>
    item.parentMenuToggleOnly &&
    (item.href === TOOLS_HUB_HE_PATH || item.href === TOOLS_HUB_EN_PATH)
      ? { ...item, toolGroups: liveToolsNavGroups(locale) }
      : item,
  );
}

function primaryNavWithServiceAreas(nav: NavItem[], locale: Locale): NavItem[] {
  const contactHref = locale === "en" ? "/en/contact-us/" : "/contact-us/";
  const idx = nav.findIndex((item) => item.href === contactHref);
  const areas = serviceAreasNavItem(locale);
  if (idx === -1) return [...nav, areas];
  return [...nav.slice(0, idx), areas, ...nav.slice(idx)];
}

export function getSiteConfig(locale: Locale = "he"): SiteConfig {
  if (locale === "en") {
    return {
      ...SITE,
      tagline: "Digital Marketing Agency",
      description: "Digital marketing agency — websites, SEO, paid ads, and social media",
      language: "en",
      dir: "ltr",
      locale: "en-US",
      foundedNote: "Since 2018",
      primaryNav: primaryNavWithServiceAreas(primaryNavWithToolGroups(PRIMARY_NAV_EN, "en"), "en"),
      footerLegalLinks: FOOTER_LEGAL_LINKS_EN,
      footerBrand: FOOTER_BRAND_EN,
      footerNavLinks: PRIMARY_NAV_EN.filter((n) => !FREE_TOOLS_PARENT_FLAG(n)).map(
        ({ label, href }) => ({ label, href }),
      ),
      footerServiceLinks: PRIMARY_NAV_EN.find((n) => n.children)?.children ?? [],
      footerFreeToolLinks: FOOTER_FREE_TOOL_LINKS_EN,
      footerFreeToolsHeading: "Tools",
      footerLocationLinks: [
        { label: "Google Maps", href: SITE.mapsUrl },
        { label: "Waze", href: SITE.wazeUrl },
        { label: "Navigate", href: SITE.navigateUrl },
      ],
    };
  }

  return {
    ...SITE,
    primaryNav: primaryNavWithServiceAreas(primaryNavWithToolGroups(PRIMARY_NAV, "he"), "he"),
    footerLegalLinks: FOOTER_LEGAL_LINKS,
    footerBrand: FOOTER_BRAND,
    footerNavLinks: FOOTER_NAV_LINKS,
    footerServiceLinks: FOOTER_SERVICE_LINKS,
    footerFreeToolLinks: FOOTER_FREE_TOOL_LINKS,
    footerFreeToolsHeading: "כלי בדיקה",
    footerLocationLinks: FOOTER_LOCATION_LINKS,
  };
}
