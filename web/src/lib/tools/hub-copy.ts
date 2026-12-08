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
    "כלים מקצועיים לבדיקה עצמית של הנראות הדיגיטלית, תקינות האתר ותכנון תקציבי פרסום. כל כלי עומד בפני עצמו; אפשר להתחיל בלי להשאיר פרטים.",
  categoriesTitle: "קטגוריות",
  ctaTitle: "רוצים ליווי מקצועי?",
  ctaBody: "הצוות שלנו מלווה עסקים ב-SEO, Google Ads, סושיאל ובניית אתרים — עם דוחות מדידים ושקיפות.",
  ctaButton: "יצירת קשר לייעוץ",
  ctaHref: "/contact-us/",
  articleNote: "מדריכים מעמיקים נשארים במאמרים המקוריים — כאן מתמקדים בהרצת הכלי.",
};

const EN: ToolsHubCopy = {
  title: "Business check & calculator tools",
  seoTitle: "Free digital marketing tools | ADWRKS 365",
  seoDescription:
    "ADWRKS 365 tool hub: visibility on Google and AI, site speed, ROI calculator, and more — free, in English, no commitment.",
  intro:
    "Professional self-service checks for visibility, site health, and ad budget planning. Each tool stands alone; start without leaving your details.",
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