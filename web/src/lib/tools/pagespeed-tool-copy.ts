import type { Locale } from "@/i18n/routing";

export type ToolFaqItem = { question: string; answer: string };

export type ToolStepCard = { title: string; text: string };

export type PageSpeedToolCopy = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  howTitle: string;
  howSteps: string[];
  howStepCards: ToolStepCard[];
  whatYouGetTitle: string;
  whatYouGet: ToolStepCard[];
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
  scoreGuidanceTitle: string;
  scoreGuidanceBody: string;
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
  howStepCards: [
    { title: "כתובת לבדיקה", text: "מזינים דף בית או עמוד נחיתה — הכלי בודק URL אחד בכל ריצה." },
    { title: "נייד או מחשב", text: "בוחרים אסטרטגיה ומריצים — המכסה היומית משותפת לכל הגולשים באתר." },
    { title: "ציון ומדדים", text: "מקבלים ציון ביצועים וקטגוריות איכות כשהממשק מחזיר אותן." },
  ],
  whatYouGetTitle: "מה מקבלים?",
  whatYouGet: [
    { title: "ציון ביצועים", text: "מדד PageSpeed רשמי לדף שנבחר — נייד ו/או מחשב." },
    { title: "Core Web Vitals", text: "קשר ישיר לחוויית משתמש ולמדדי איכות שגוגל מדגישה." },
    { title: "המלצת המשך", text: "רמזים לפי הציון + קישורים למדריך ולבדיקת נראות." },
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
  articleHref: "/שיפור-מהירות-אתר-2026-pagespeed/",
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
    {
      question: "מה עושים אם הציון נמוך?",
      answer:
        "משווים נייד מול מחשב ומנסים לזהות מה מאט: תמונות כבדות, קוד, אחסון, תוספים או הגדרות אחרות. המשך אפשרי במדריך שיפור מהירות, בבדיקת נראות מקיפה או בייעוץ — הקישורים למטה בעמוד.",
    },
  ],
  ctaTitle: "צריכים אופטימיזציה מקצועית?",
  ctaBody:
    "ציון נמוך לעיתים נובע מתמונות כבדות, קוד, אחסון, תוספים או שילוב של גורמים — וצריך אבחון כדי לדעת מה לתקן. ADWRKS 365 מלווה בשדרוג אתר, אחסון ותחזוקה.",
  ctaButton: "שירותי בניית אתרים ואחסון",
  ctaHref: "/website-building/",
  scoreGuidanceTitle: "אם קיבלתם ציון נמוך (מתחת ל-50)",
  scoreGuidanceBody:
    "ציון נמוך לא אומר בהכרח שהאתר לא עובד, אבל לגולשים זה חוויה איטית יותר. כדאי לשמור את הכתובת שנבדקה, להשוות ציון בנייד ובמחשב, ולבדוק מה מאט — תמונות, קוד, אחסון או תוספים. אפשר להמשיך במדריך שיפור PageSpeed (קישור למטה), בבדיקת נראות, או לפנות לייעוץ דרך «צור קשר» / «בדיקת התאמה» בתחתית העמוד.",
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
  howStepCards: [
    { title: "Pick a URL", text: "Enter a home or landing page — one URL per run." },
    { title: "Mobile or desktop", text: "Choose a strategy and run — daily quota is shared across visitors." },
    { title: "Scores & categories", text: "Get a performance score plus quality categories when the API returns them." },
  ],
  whatYouGetTitle: "What you get",
  whatYouGet: [
    { title: "Performance score", text: "Official PageSpeed score for the URL you tested — mobile and/or desktop." },
    { title: "Core Web Vitals context", text: "Tied to user experience and the quality signals Google emphasizes." },
    { title: "Next steps", text: "Hints based on your score plus links to our guide and visibility check." },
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
  articleHref: "/en/website-speed-optimization-2026-pagespeed/",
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
    {
      question: "What if the score is low?",
      answer:
        "Compare mobile vs desktop and look for what slows the page — heavy images, scripts, hosting, plugins, or other settings. Follow the speed guide or visibility check links below, or contact us for a review.",
    },
  ],
  ctaTitle: "Need professional optimization?",
  ctaBody:
    "A low score can come from heavy images, code, hosting, plugins, or a mix of factors — you need a proper check to see what to fix. ADWRKS 365 helps with upgrades, hosting, and maintenance.",
  ctaButton: "Website building & hosting",
  ctaHref: "/en/website-building/",
  scoreGuidanceTitle: "If your score is below 50",
  scoreGuidanceBody:
    "A low score does not always mean the site is broken, but visitors may wait longer to load. Save the URL you tested, compare mobile and desktop, and check likely causes — images, code, hosting, or plugins. Next: speed optimization guide and visibility check (links below), or contact / fit check at the bottom of the page.",
};

export function getPageSpeedToolCopy(locale: Locale): PageSpeedToolCopy {
  const base = locale === "en" ? EN : HE;
  return {
    ...base,
    visibilityHref: locale === "en" ? "/en/website-check/" : base.visibilityHref,
    ctaHref: locale === "en" ? "/en/website-building/" : base.ctaHref,
  };
}