import type { Locale } from "@/i18n/routing";

export type ToolsHubCopy = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  categoriesTitle: string;
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  ctaHref: string;
  articleNote: string;
};

const HE: ToolsHubCopy = {
  title: "כלי בדיקה ומחשבונים לעסקים",
  seoTitle: "כלי בדיקה ומחשבונים דיגיטליים | ADWRKS 365",
  seoDescription:
    "מרכז כלי הבדיקה של Adwrks 365: נראות בגוגל וב-AI, מהירות אתר, מחשבון ROI ועוד — בחינם, בעברית, ללא התחייבות.",
  intro:
    "מגוון כלים מקצועיים וחינמיים לבדיקת האתר, שיפור הנראות בגוגל ובמנועי AI, ניתוח ביצועים ותכנון תקציבי פרסום. קבלו תובנות שיעזרו לכם להבין מה עובד בעסק ומה אפשר לשפר.",
  categoriesTitle: "קטגוריות",
  ctaTitle: "רוצים ליווי מקצועי?",
  ctaBody: "הצוות שלנו מלווה עסקים ב-SEO, Google Ads, סושיאל ובניית אתרים — עם דוחות מדידים ושקיפות.",
  ctaButton: "יצירת קשר לייעוץ",
  ctaHref: "/contact-us/",
  articleNote: "מדריכים מעמיקים נשארים במאמרים המקוריים — כאן מתמקדים בהרצת הכלי.",
};

const EN: ToolsHubCopy = {
  title: "Business tools & calculators",
  seoTitle: "Free digital marketing tools | ADWRKS 365",
  seoDescription:
    "ADWRKS 365 tool hub: visibility on Google and AI, site speed, ROI calculator, and more — free, in English, no commitment.",
  intro:
    "Professional free tools to check your site, improve visibility on Google and AI engines, analyze performance, and plan ad budgets — with insights on what works and what to improve.",
  categoriesTitle: "Categories",
  ctaTitle: "Want expert support?",
  ctaBody: "Our team delivers SEO, Google Ads, social, and websites with measurable reporting and clear guidance.",
  ctaButton: "Contact us for a consult",
  ctaHref: "/en/contact-us/",
  articleNote: "In-depth guides stay in the original articles — tool pages focus on running the check.",
};

export function getToolsHubCopy(locale: Locale): ToolsHubCopy {
  const base = locale === "en" ? EN : HE;
  return { ...base, ctaHref: locale === "en" ? "/en/contact-us/" : base.ctaHref };
}