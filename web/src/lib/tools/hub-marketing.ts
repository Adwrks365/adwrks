import type { Locale } from "@/i18n/routing";
import type { ToolCategoryId } from "./catalog";

export type ToolHubCardCopy = {
  description: string;
  bullets: string[];
  cta: string;
};

export type CategoryHubCopy = {
  intro: string;
};

const CATEGORY_COPY: Record<ToolCategoryId, Record<Locale, CategoryHubCopy>> = {
  visibility: {
    he: {
      intro: "בדיקות נראות אורגנית ובינה מלאכותית — להבין איך גוגל ומודלים רואים את העסק לפני שמשקיעים בקידום.",
    },
    en: {
      intro: "Organic and AI visibility checks — see how Google and models perceive your business before you invest in growth.",
    },
  },
  website: {
    he: {
      intro: "בדיקות טכניות לאתר — מהירות, Core Web Vitals ותקינות בסיסית לדפי נחיתה.",
    },
    en: {
      intro: "Technical site checks — speed, Core Web Vitals, and baseline health for key pages.",
    },
  },
  calculators: {
    he: {
      intro: "מחשבונים לתכנון תקציבי פרסום — להשוות תרחישים לפני שמפעילים קמפיין.",
    },
    en: {
      intro: "Ad planning calculators — compare scenarios before you launch campaigns.",
    },
  },
};

const TOOL_CARDS: Record<string, Record<Locale, ToolHubCardCopy>> = {
  visibility_check: {
    he: {
      description: "סריקה אוטומטית של האתר, גוגל, סקירות AI ונוכחות דיגיטלית — עם המלצות לשיפור.",
      bullets: ["מדדים בגוגל ו-AI Overviews", "תקינות אתר ובסיס SEO", "ללא התחייבות"],
      cta: "להריץ בדיקת נראות",
    },
    en: {
      description: "Automated scan of your site, Google, AI Overviews, and digital presence — with clear next steps.",
      bullets: ["Google & AI Overview signals", "Site health & SEO basics", "No commitment"],
      cta: "Run visibility check",
    },
  },
  pagespeed: {
    he: {
      description: "ציון PageSpeed לנייד ולמחשב לדף שתבחרו — מבוסס ממשק Google הרשמי.",
      bullets: ["ביצועים ו-Core Web Vitals", "עד 3 בדיקות ביום", "דגימה לרגע הבדיקה"],
      cta: "לבדיקת מהירות",
    },
    en: {
      description: "Mobile and desktop PageSpeed scores for your URL — via Google’s official API.",
      bullets: ["Performance & Core Web Vitals", "Up to 3 runs per day", "Snapshot in time"],
      cta: "Run speed test",
    },
  },
  roi_calculator: {
    he: {
      description: "תכנון ROI ו-ROAS לפי תקציב, CPL, המרות ושווי עסקה — עם benchmark מהמדריך שלנו.",
      bullets: ["Google Ads ו-Meta", "לידים, רווח והחזר משוער", "ללא שליחת נתונים לצד שלישי"],
      cta: "למחשבון ROI",
    },
    en: {
      description: "Plan ROI and ROAS from budget, CPL, conversion rate, and order value — with guide benchmarks.",
      bullets: ["Google Ads & Meta", "Leads, profit & return estimates", "No third-party data upload"],
      cta: "Open ROI calculator",
    },
  },
};

export type WhyUseCard = { title: string; text: string };

const WHY_USE: Record<Locale, { title: string; subtitle: string; cards: WhyUseCard[] }> = {
  he: {
    title: "למה להשתמש בכלים האלה?",
    subtitle: "כלים חינמיים לבעלי עסקים וצוותי שיווק — לקבל תמונת מצב לפני החלטות תקציב או ייעוץ.",
    cards: [
      {
        title: "חיסכון בזמן",
        text: "בדיקה עצמית בדקות במקום לאסוף ידנית נתונים מכמה מקורות.",
      },
      {
        title: "תובנות מעשיות",
        text: "מדדים ברורים ושפה מקצועית — קל להעביר לצוות או לספק.",
      },
      {
        title: "שיווק ואתר חכמים יותר",
        text: "משפרים נראות, ביצועים ותכנון פרסום על בסיס נתונים, לא ניחושים.",
      },
    ],
  },
  en: {
    title: "Why use these tools?",
    subtitle: "Free checks for owners and marketing teams — get a snapshot before budget decisions or agency calls.",
    cards: [
      {
        title: "Save time",
        text: "Self-serve checks in minutes instead of stitching data from multiple tabs.",
      },
      {
        title: "Actionable insight",
        text: "Clear metrics and professional language — easy to share with your team or agency.",
      },
      {
        title: "Smarter marketing & sites",
        text: "Improve visibility, performance, and ad planning from data — not guesses.",
      },
    ],
  },
};

const HERO_EXTRAS: Record<Locale, { subtitle: string; trust: string[] }> = {
  he: {
    subtitle: "כלי בדיקה ומחשבונים חינמיים — בעברית, ללא התחייבות",
    trust: ["ללא כרטיס אשראי", "כל כלי עומד בפני עצמו", "מדריכים מעמיקים במאמרים"],
  },
  en: {
    subtitle: "Free checks & calculators — in English, no commitment",
    trust: ["No credit card", "Each tool stands alone", "Deep guides in our articles"],
  },
};

export function getCategoryHubCopy(category: ToolCategoryId, locale: Locale): CategoryHubCopy {
  return CATEGORY_COPY[category][locale];
}

export function getToolHubCardCopy(toolId: string, locale: Locale): ToolHubCardCopy | null {
  return TOOL_CARDS[toolId]?.[locale] ?? null;
}

export function getToolsWhyUse(locale: Locale) {
  return WHY_USE[locale];
}

export function getToolsHeroExtras(locale: Locale) {
  return HERO_EXTRAS[locale];
}