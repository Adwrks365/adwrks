import type { Locale } from "@/i18n/routing";
import { SITE_CHECK_EN_PATH, SITE_CHECK_HE_PATH } from "@/lib/pages/site-check/paths";
import {
  TOOL_PAGESPEED_EN_PATH,
  TOOL_PAGESPEED_HE_PATH,
  TOOL_ROI_EN_PATH,
  TOOL_ROI_HE_PATH,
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
  icon: "visibility" | "gauge" | "roi" | "seo" | "rank" | "ai" | "maps" | "competitors" | "tags" | "leads" | "schema" | "ssl" | "links" | "roas" | "cpl" | "budget";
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
];

export const PLANNED_TOOLS_PREVIEW: { category: ToolCategoryId; labels: Record<Locale, string> }[] = [
  { category: "visibility", labels: { he: "בדיקת SEO לאתר", en: "On-page SEO check" } },
  { category: "visibility", labels: { he: "בדיקת מיקומים בגוגל", en: "Google rank spot-check" } },
  { category: "visibility", labels: { he: "בדיקת נראות ב-AI", en: "AI visibility sampler" } },
  { category: "visibility", labels: { he: "נראות בגוגל מפות", en: "Google Maps visibility" } },
  { category: "visibility", labels: { he: "השוואת מתחרים", en: "Competitor compare" } },
  { category: "website", labels: { he: "תגי מדידה ופיקסלים", en: "Analytics & pixels" } },
  { category: "website", labels: { he: "מוכנות לקבלת פניות", en: "Lead readiness" } },
  { category: "website", labels: { he: "נתונים מובנים Schema", en: "Structured data check" } },
  { category: "website", labels: { he: "SSL ואבטחת אתר", en: "SSL & security headers" } },
  { category: "website", labels: { he: "קישורים חשודים (אבטחה)", en: "Suspicious links (security)" } },
  { category: "calculators", labels: { he: "מחשבון ROAS", en: "ROAS calculator" } },
  { category: "calculators", labels: { he: "מחשבון עלות ליד", en: "Cost per lead" } },
  { category: "calculators", labels: { he: "מחשבון תקציב פרסום", en: "Ad budget planner" } },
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