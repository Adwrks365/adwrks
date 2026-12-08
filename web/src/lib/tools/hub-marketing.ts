import type { Locale } from "@/i18n/routing";
import type { ToolCategoryId } from "./catalog";

export type ToolHubCardCopy = {
  description: string;
  bullets: string[];
  cta: string;
};

const CATEGORY_LABELS: Record<ToolCategoryId, Record<Locale, string>> = {
  visibility: { he: "קידום ונראות דיגיטלית", en: "Visibility & SEO" },
  website: { he: "בדיקות אתרים והמרות", en: "Site health & conversions" },
  calculators: { he: "מחשבונים לעסקים", en: "Business calculators" },
};

const TOOL_CARDS: Record<string, Record<Locale, ToolHubCardCopy>> = {
  visibility_check: {
    he: {
      description: "גלו איך האתר, גוגל ומנועי AI רואים את העסק — דוח אוטומטי עם כיווני שיפור ברורים.",
      bullets: ["בדיקת SEO", "נראות בגוגל", "נראות במנועי AI"],
      cta: "בדקו את האתר",
    },
    en: {
      description: "See how your site, Google, and AI engines perceive your business — automated output with clear next steps.",
      bullets: ["SEO check", "Google visibility", "AI engine visibility"],
      cta: "Check your site",
    },
  },
  pagespeed: {
    he: {
      description: "בדקו מהירות טעינה לדף חשוב — ציון ביצועים ומדדים כשהממשק מחזיר אותם.",
      bullets: ["ציון ביצועים", "Core Web Vitals, כאשר נתונים זמינים", "המלצות לשיפור"],
      cta: "בדקו מהירות",
    },
    en: {
      description: "Test load speed on a key URL — performance score and metrics when the API returns them.",
      bullets: ["Performance score", "Core Web Vitals when data is available", "Improvement guidance"],
      cta: "Test speed",
    },
  },
  roi_calculator: {
    he: {
      description: "תכננו תקציב פרסום והחזר השקעה לפי הנתונים שלכם — לפני הפעלת קמפיין.",
      bullets: ["החזר השקעה", "חישוב ROAS", "תכנון תקציב"],
      cta: "למחשבון ROI",
    },
    en: {
      description: "Plan ad budget and return on spend from your inputs — before you launch campaigns.",
      bullets: ["Return on investment", "ROAS estimate", "Budget planning"],
      cta: "ROI calculator",
    },
  },
};

export type WhyUseCard = { title: string; text: string };

const WHY_USE: Record<Locale, { title: string; subtitle: string; cards: WhyUseCard[] }> = {
  he: {
    title: "כלים חכמים. החלטות טובות יותר.",
    subtitle: "תמונת מצב מהירה לפני החלטות תקציב או ייעוץ.",
    cards: [
      { title: "חיסכון בזמן", text: "בדיקה עצמית בדקות במקום לאסוף נתונים ידנית." },
      { title: "תובנות מעשיות", text: "מדדים ברורים שקל להעביר לצוות או לספק." },
      { title: "שיווק חכם יותר", text: "תכנון ושיפור על בסיס נתונים, לא ניחושים." },
    ],
  },
  en: {
    title: "Smart tools. Better decisions.",
    subtitle: "A quick snapshot before budget calls or agency support.",
    cards: [
      { title: "Save time", text: "Self-serve checks in minutes instead of manual research." },
      { title: "Actionable insight", text: "Clear metrics you can share with your team or agency." },
      { title: "Smarter marketing", text: "Plan and improve from data — not guesses." },
    ],
  },
};

const HERO_PERKS: Record<Locale, string[]> = {
  he: ["ללא התחייבות", "ללא הרשמה", "תוצאות אונליין"],
  en: ["No commitment", "No sign-up", "Online results"],
};

export function getCategoryLabel(category: ToolCategoryId, locale: Locale): string {
  return CATEGORY_LABELS[category][locale];
}

export function getToolHubCardCopy(toolId: string, locale: Locale): ToolHubCardCopy | null {
  return TOOL_CARDS[toolId]?.[locale] ?? null;
}

export function getToolsWhyUse(locale: Locale) {
  return WHY_USE[locale];
}

export function getToolsHeroPerks(locale: Locale): string[] {
  return HERO_PERKS[locale];
}