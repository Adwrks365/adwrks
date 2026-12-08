import type { Locale } from "@/i18n/routing";

export type ToolFaqItem = { question: string; answer: string };

export type PageSpeedToolCopy = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  howTitle: string;
  howSteps: string[];
  limitsTitle: string;
  limits: string[];
  resultsTitle: string;
  resultsBody: string;
  articleLinkLabel: string;
  articleHref: string;
  visibilityLinkLabel: string;
  visibilityHref: string;
  faqTitle: string;
  faq: ToolFaqItem[];
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  ctaHref: string;
};

const HE: PageSpeedToolCopy = {
  title: "בדיקת מהירות אתר בחינם",
  seoTitle: "בדיקת מהירות אתר — PageSpeed Insights | ADWRKS 365",
  seoDescription:
    "הזינו כתובת אתר וקבלו ציון ביצועים לנייד ולמחשב לפי Google PageSpeed. מכסה יומית מוגבלת — ללא התחייבות.",
  intro:
    "הכלי בודק מהירות טעינה בעזרת ממשק PageSpeed Insights של Google. התוצאה היא דגימה לרגע הבדיקה — לא הבטחה לדירוג.",
  howTitle: "איך זה עובד?",
  howSteps: [
    "מזינים כתובת דף (בית או עמוד פנימי).",
    "בוחרים נייד או מחשב ומפעילים בדיקה.",
    "מקבלים ציון ביצועים וארבע קטגוריות איכות (כשזמין בממשק).",
  ],
  limitsTitle: "מגבלות",
  limits: [
    "עד שלוש בדיקות ליום לפי מכסת ממשק PageSpeed (משותפת לכל הגולשים באתר).",
    "הבדיקה מתייחסת לדף יחיד — לא לכל האתר.",
    "תוצאות עשויות להשתנות בין ריצות בשל רשת, מטמון ושרת.",
  ],
  resultsTitle: "מה אומר הציון?",
  resultsBody:
    "ציון ביצועים גבוה מצביע על טעינה מהירה יותר — גורם לחוויית משתמש ול-Core Web Vitals. הוא לא מבטיח דירוג SEO לבד.",
  articleLinkLabel: "מדריך מקצועי: בדיקת מהירות ושיפור PageSpeed",
  articleHref: "/בדיקת-מהירות-אתר/",
  visibilityLinkLabel: "בדיקת נראות בגוגל וב-AI",
  visibilityHref: "/בדיקת-אתר/",
  faqTitle: "שאלות נפוצות",
  faq: [
    {
      question: "מהו ציון PageSpeed טוב?",
      answer: "מעל 90 נחשב טוב לרוב העסקים; בין 50–89 דורש שיפור; מתחת ל-50 מצביע על בעיה משמעותית.",
    },
    {
      question: "האם זה אותו דבר כמו דירוג בגוגל?",
      answer: "לא. PageSpeed מודד מהירות טעינה; דירוג אורגני תלוי בעשרות גורמים נוספים.",
    },
  ],
  ctaTitle: "צריכים אופטימיזציה מקצועית?",
  ctaBody: "צוות ADWRKS 365 מטפל באחסון, בניית אתרים ושיפור ביצועים.",
  ctaButton: "שירותי בניית אתרים ואחסון",
  ctaHref: "/website-building/",
};

const EN: PageSpeedToolCopy = {
  title: "Free website speed test",
  seoTitle: "Website speed test — PageSpeed Insights | ADWRKS 365",
  seoDescription:
    "Enter a URL and get mobile and desktop performance scores via Google PageSpeed. Daily quota applies — no commitment.",
  intro:
    "This tool measures load speed through Google’s PageSpeed Insights API. Results are a snapshot in time — not a ranking guarantee.",
  howTitle: "How it works",
  howSteps: [
    "Enter a page URL (home or inner page).",
    "Choose mobile or desktop and run the test.",
    "See a performance score plus quality categories when the API returns them.",
  ],
  limitsTitle: "Limits",
  limits: [
    "Up to three tests per day per site quota (shared across visitors).",
    "One URL per run — not a full-site crawl.",
    "Results can vary between runs due to cache, network, and hosting.",
  ],
  resultsTitle: "What does the score mean?",
  resultsBody:
    "A higher performance score usually means faster loads — relevant to UX and Core Web Vitals. It does not alone guarantee SEO rankings.",
  articleLinkLabel: "Expert guide: speed testing and PageSpeed improvements",
  articleHref: "/en/website-speed-test/",
  visibilityLinkLabel: "Visibility check on Google and AI",
  visibilityHref: "/en/website-check/",
  faqTitle: "FAQ",
  faq: [
    {
      question: "What is a good PageSpeed score?",
      answer: "Above 90 is strong for most sites; 50–89 needs work; below 50 signals a serious issue.",
    },
    {
      question: "Is this the same as Google ranking?",
      answer: "No. PageSpeed measures load time; organic rankings depend on many other factors.",
    },
  ],
  ctaTitle: "Need professional optimization?",
  ctaBody: "ADWRKS 365 helps with hosting, websites, and performance work.",
  ctaButton: "Website building & hosting",
  ctaHref: "/en/website-building/",
};

export function getPageSpeedToolCopy(locale: Locale): PageSpeedToolCopy {
  const base = locale === "en" ? EN : HE;
  return {
    ...base,
    visibilityHref: locale === "en" ? "/en/website-check/" : base.visibilityHref,
    ctaHref: locale === "en" ? "/en/website-building/" : base.ctaHref,
  };
}