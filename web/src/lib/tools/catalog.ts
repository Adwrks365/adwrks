import type { Locale } from "@/i18n/routing";
import { SITE_CHECK_EN_PATH, SITE_CHECK_HE_PATH } from "@/lib/pages/site-check/paths";
import {
  TOOL_AD_BUDGET_EN_PATH,
  TOOL_AD_BUDGET_HE_PATH,
  TOOL_CPL_EN_PATH,
  TOOL_CPL_HE_PATH,
  TOOL_PAGESPEED_EN_PATH,
  TOOL_PAGESPEED_HE_PATH,
  TOOL_LEAD_READINESS_EN_PATH,
  TOOL_LEAD_READINESS_HE_PATH,
  TOOL_ROAS_EN_PATH,
  TOOL_ROAS_HE_PATH,
  TOOL_ROI_EN_PATH,
  TOOL_ROI_HE_PATH,
  TOOL_TRACKING_TAGS_EN_PATH,
  TOOL_TRACKING_TAGS_HE_PATH,
  TOOL_WEBSITE_COST_EN_PATH,
  TOOL_WEBSITE_COST_HE_PATH,
  TOOLS_HUB_EN_PATH,
  TOOLS_HUB_HE_PATH,
} from "./paths";

export type ToolCategoryId = "visibility" | "website" | "calculators";

export type PublicToolStatus = "live" | "planned";

export type PublicToolDefinition = {
  id: string;
  category: ToolCategoryId;
  status: PublicToolStatus;
  href: (locale: Locale) => string;
  labels: Record<Locale, { title: string; short: string }>;
  icon: "visibility" | "gauge" | "roi" | "seo" | "rank" | "ai" | "maps" | "competitors" | "tags" | "leads" | "schema" | "ssl" | "links" | "roas" | "cpl" | "budget" | "website";
  paidApi: boolean;
};

/** Only `live` tools appear in hub cards and navigation. */
export const PUBLIC_TOOLS: PublicToolDefinition[] = [
  {
    id: "visibility_check",
    category: "visibility",
    status: "live",
    href: (l) => (l === "en" ? SITE_CHECK_EN_PATH : SITE_CHECK_HE_PATH),
    labels: {
      he: { title: "בדיקת אתר ונראות העסק", short: "גוגל, סקירות AI ונראות במודלים — בחינם." },
      en: { title: "Website & business visibility check", short: "Google, AI Overviews, and model answers — free." },
    },
    icon: "visibility",
    paidApi: true,
  },
  {
    id: "pagespeed",
    category: "website",
    status: "live",
    href: (l) => (l === "en" ? TOOL_PAGESPEED_EN_PATH : TOOL_PAGESPEED_HE_PATH),
    labels: {
      he: { title: "בדיקת מהירות אתר", short: "ציון PageSpeed ו-Core Web Vitals לדף שתבחרו." },
      en: { title: "Website speed test", short: "PageSpeed score and Core Web Vitals for your URL." },
    },
    icon: "gauge",
    paidApi: false,
  },
  {
    id: "tracking_tags",
    category: "website",
    status: "live",
    href: (l) => (l === "en" ? TOOL_TRACKING_TAGS_EN_PATH : TOOL_TRACKING_TAGS_HE_PATH),
    labels: {
      he: {
        title: "בדיקת תגי מדידה ופיקסלים",
        short: "GA4, GTM, Meta ועוד — זיהוי סטטי בקוד HTML.",
      },
      en: {
        title: "Tracking tags & pixels check",
        short: "GA4, GTM, Meta, and more — static HTML detection.",
      },
    },
    icon: "tags",
    paidApi: false,
  },
  {
    id: "lead_readiness",
    category: "website",
    status: "live",
    href: (l) => (l === "en" ? TOOL_LEAD_READINESS_EN_PATH : TOOL_LEAD_READINESS_HE_PATH),
    labels: {
      he: {
        title: "בדיקת מוכנות לקבלת פניות",
        short: "טלפון, וואטסאפ, טפסים ו-CTA — בלי שליחת פניות.",
      },
      en: {
        title: "Lead readiness check",
        short: "Phone, WhatsApp, forms, and CTAs — no real submissions.",
      },
    },
    icon: "leads",
    paidApi: false,
  },
  {
    id: "roi_calculator",
    category: "calculators",
    status: "live",
    href: (l) => (l === "en" ? TOOL_ROI_EN_PATH : TOOL_ROI_HE_PATH),
    labels: {
      he: { title: "מחשבון ROI לפרסום", short: "תכנון החזר השקעה — ללא API בתשלום." },
      en: { title: "Advertising ROI calculator", short: "Plan return on ad spend — no paid APIs." },
    },
    icon: "roi",
    paidApi: false,
  },
  {
    id: "website_cost_calculator",
    category: "calculators",
    status: "live",
    href: (l) => (l === "en" ? TOOL_WEBSITE_COST_EN_PATH : TOOL_WEBSITE_COST_HE_PATH),
    labels: {
      he: { title: "מחשבון עלות בניית אתר", short: "אומדן מחיר לפי מחירון — לפני מע״מ, לא הצעה מחייבת." },
      en: { title: "Website build cost calculator", short: "List-based estimate — before VAT, non-binding." },
    },
    icon: "website",
    paidApi: false,
  },
  {
    id: "roas_calculator",
    category: "calculators",
    status: "live",
    href: (l) => (l === "en" ? TOOL_ROAS_EN_PATH : TOOL_ROAS_HE_PATH),
    labels: {
      he: { title: "מחשבון ROAS", short: "יחס הכנסה להוצאה בפרסום — מכפיל ואחוזים." },
      en: { title: "ROAS calculator", short: "Revenue vs ad spend — multiplier and percent." },
    },
    icon: "roas",
    paidApi: false,
  },
  {
    id: "cpl_calculator",
    category: "calculators",
    status: "live",
    href: (l) => (l === "en" ? TOOL_CPL_EN_PATH : TOOL_CPL_HE_PATH),
    labels: {
      he: { title: "מחשבון עלות ליד", short: "CPL, לקוחות משוערים ועלות רכישה." },
      en: { title: "Cost per lead calculator", short: "CPL, estimated customers, and CAC." },
    },
    icon: "cpl",
    paidApi: false,
  },
  {
    id: "ad_budget_calculator",
    category: "calculators",
    status: "live",
    href: (l) => (l === "en" ? TOOL_AD_BUDGET_EN_PATH : TOOL_AD_BUDGET_HE_PATH),
    labels: {
      he: { title: "מחשבון תקציב פרסום", short: "תכנון תקציב מדיה לפי יעד לידים או לקוחות." },
      en: { title: "Ad budget calculator", short: "Media budget from lead or customer targets." },
    },
    icon: "budget",
    paidApi: false,
  },
];

export const PLANNED_TOOLS_PREVIEW: { category: ToolCategoryId; labels: Record<Locale, string> }[] = [
  { category: "visibility", labels: { he: "בדיקת SEO לאתר", en: "On-page SEO check" } },
  { category: "visibility", labels: { he: "בדיקת מיקומים בגוגל", en: "Google rank spot-check" } },
  { category: "visibility", labels: { he: "בדיקת נראות ב-AI", en: "AI visibility sampler" } },
  { category: "visibility", labels: { he: "נראות בגוגל מפות", en: "Google Maps visibility" } },
  { category: "visibility", labels: { he: "השוואת מתחרים", en: "Competitor compare" } },
  { category: "website", labels: { he: "נתונים מובנים Schema", en: "Structured data check" } },
  { category: "website", labels: { he: "SSL ואבטחת אתר", en: "SSL & security headers" } },
  { category: "website", labels: { he: "קישורים חשודים (אבטחה)", en: "Suspicious links (security)" } },
];

export type ToolNavGroup = {
  id: ToolCategoryId;
  label: string;
  items: { label: string; href: string }[];
};

export function liveToolsNavGroups(locale: Locale): ToolNavGroup[] {
  const titles: Record<ToolCategoryId, Record<Locale, string>> = {
    visibility: { he: "קידום ונראות דיגיטלית", en: "Visibility & SEO" },
    website: { he: "בדיקות אתרים והמרות", en: "Site health & conversions" },
    calculators: { he: "מחשבונים לעסקים", en: "Business calculators" },
  };
  const order: ToolCategoryId[] = ["visibility", "website", "calculators"];
  return order.map((id) => ({
    id,
    label: titles[id][locale],
    items: PUBLIC_TOOLS.filter((t) => t.status === "live" && t.category === id).map((t) => ({
      label: t.labels[locale].title,
      href: t.href(locale),
    })),
  }));
}

export function toolsHubPath(locale: Locale): string {
  return locale === "en" ? TOOLS_HUB_EN_PATH : TOOLS_HUB_HE_PATH;
}

export function liveToolsForHub(locale: Locale): PublicToolDefinition[] {
  return PUBLIC_TOOLS.filter((t) => t.status === "live");
}