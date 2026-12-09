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
  tracking_tags: {
    he: {
      description: "גלו אילו מערכות מדידה מופיעות בקוד — GA4, GTM, Meta, TikTok ועוד. בדיקה סטטית ללא אירועים.",
      bullets: ["זיהוי בקוד HTML", "סטטוס והמלצות", "שקיפות על מגבלות"],
      cta: "בדקו תגים",
    },
    en: {
      description: "See which measurement tags appear in HTML — GA4, GTM, Meta, TikTok, and more. Static, no events fired.",
      bullets: ["HTML signature scan", "Status and tips", "Clear limits"],
      cta: "Check tags",
    },
  },
  lead_readiness: {
    he: {
      description: "בדקו טלפון, וואטסאפ, טפסים ו-CTA — דוח מוכנות מותאם לסוג האתר, בלי לשלוח פניות.",
      bullets: ["ערוצי פנייה", "ציון אוטומטי", "שלושה צעדי שיפור"],
      cta: "בדקו מוכנות",
    },
    en: {
      description: "Review phone, WhatsApp, forms, and CTAs — readiness report by site type, no real submissions.",
      bullets: ["Contact channels", "Automated score", "Top three fixes"],
      cta: "Check readiness",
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
  website_cost_calculator: {
    he: {
      description: "הערכת מחיר ראשונית לדף נחיתה, אתר תדמית או אתר בעמוד אחד — לפי המחירון, לפני מע״מ.",
      bullets: ["בחירת סוג אתר", "דרישות מיוחדות בהצעה", "ללא API בתשלום"],
      cta: "למחשבון עלות",
    },
    en: {
      description: "Starting estimate for landing, one-page, or corporate sites from the ADWRKS list — before VAT.",
      bullets: ["Approved list prices", "Complex scope quoted", "No paid APIs"],
      cta: "Website cost tool",
    },
  },
  roas_calculator: {
    he: {
      description: "חשבו יחס הכנסה להוצאה בפרסום — מכפיל, אחוזים ויעד ROAS.",
      bullets: ["ROAS מיידי", "הכנסה ליעד", "הסבר מקצועי"],
      cta: "למחשבון ROAS",
    },
    en: {
      description: "Revenue vs ad spend — multiplier, percent, and target ROAS.",
      bullets: ["Instant ROAS", "Revenue to target", "Clear guidance"],
      cta: "ROAS calculator",
    },
  },
  cpl_calculator: {
    he: {
      description: "עלות לליד, לקוחות משוערים ועלות רכישה מתקציב ומספר לידים.",
      bullets: ["CPL", "עלות רכישה", "הכנסות משוערות"],
      cta: "למחשבון CPL",
    },
    en: {
      description: "Cost per lead, estimated customers, and CAC from budget and leads.",
      bullets: ["CPL", "CAC", "Revenue estimate"],
      cta: "CPL calculator",
    },
  },
  ad_budget_calculator: {
    he: {
      description: "תכננו תקציב מדיה חודשי לפי יעד לידים או לקוחות ו-CPL משוער.",
      bullets: ["יעד לידים", "יעד לקוחות", "תרחישי CPL"],
      cta: "למחשבון תקציב",
    },
    en: {
      description: "Plan monthly media budget from lead or customer targets and estimated CPL.",
      bullets: ["Lead targets", "Customer targets", "CPL scenarios"],
      cta: "Budget calculator",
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