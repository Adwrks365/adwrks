import type { Locale } from "@/i18n/routing";
import type { ToolFaqItem, ToolStepCard } from "./pagespeed-tool-copy";
import { localizeHref } from "./marketing-tool-copy";
import {
  TOOL_LEAD_READINESS_EN_PATH,
  TOOL_LEAD_READINESS_HE_PATH,
  TOOL_PAGESPEED_EN_PATH,
  TOOL_PAGESPEED_HE_PATH,
  TOOL_TRACKING_TAGS_EN_PATH,
  TOOL_TRACKING_TAGS_HE_PATH,
} from "./paths";

export type Wave2ScanToolCopy = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  howTitle: string;
  howStepCards: ToolStepCard[];
  whatYouGetTitle: string;
  whatYouGet: ToolStepCard[];
  limitsTitle: string;
  limits: string[];
  resultsTitle: string;
  resultsBody: string;
  relatedLinks: { label: string; href: string }[];
  faqTitle: string;
  faq: ToolFaqItem[];
  ctaTitle: string;
  ctaBody: string;
  ctaPrimary: string;
  ctaPrimaryHref: string;
  ctaSecondary: string;
  ctaSecondaryHref: string;
  /** Client UI strings */
  ui: {
    urlLabel: string;
    urlHint: string;
    submit: string;
    loading: string;
    remaining: string;
    errorInvalidUrl: string;
    errorLimit: string;
    errorGeneric: string;
    errorUnavailable: string;
  };
};

function tracking(locale: Locale): Wave2ScanToolCopy {
  const he = locale === "he";
  return {
    title: he ? "בדיקת תגי מדידה ופיקסלים" : "Tracking tags & pixels check",
    seoTitle: he
      ? "בדיקת תגי מדידה ופיקסלים בחינם | ADWRKS 365"
      : "Free tracking tag & pixel check | ADWRKS 365",
    seoDescription: he
      ? "הזינו כתובת אתר וגלו אילו מערכות מדידה (GA4, GTM, Meta ועוד) מופיעות בקוד — בדיקה סטטית, ללא שליחת אירועים."
      : "Enter a URL to see which measurement systems (GA4, GTM, Meta, and more) appear in HTML — static check, no events fired.",
    intro: he
      ? "הכלי סורק את קוד ה-HTML הראשוני של הדף ומזהה חתימות של מערכות מדידה ופרסום. זו בדיקה טכנית בלבד — לא אימות שהמרות עובדות."
      : "The tool scans initial page HTML for measurement and advertising signatures. Technical detection only — not proof that conversions work.",
    howTitle: he ? "איך משתמשים?" : "How to use",
    howStepCards: he
      ? [
          { title: "כתובת", text: "הדביקו דף בית או עמוד נחיתה." },
          { title: "סריקה", text: "בדיקה סטטית על HTML — ללא הרצת סקריפטים בדפדפן." },
          { title: "דוח", text: "כרטיס לכל מערכת עם סטטוס, ראיה והמלצה." },
        ]
      : [
          { title: "URL", text: "Paste a homepage or landing page." },
          { title: "Scan", text: "Static HTML analysis — no browser script execution." },
          { title: "Report", text: "Card per platform with status, evidence, and tips." },
        ],
    whatYouGetTitle: he ? "מה מקבלים?" : "What you get",
    whatYouGet: he
      ? [
          { title: "זיהוי מערכות", text: "GA4, GTM, Google Ads, Meta, TikTok, Clarity ועוד." },
          { title: "סטטוס ברור", text: "זוהה / חלקי / לא בבדיקה / לא ניתן לאמת." },
          { title: "מגבלות שקופות", text: "מה הבדיקה לא רואה (עוגיות, GTM דחוי, Server-Side)." },
        ]
      : [
          { title: "Platform list", text: "GA4, GTM, Google Ads, Meta, TikTok, Clarity, and more." },
          { title: "Clear status", text: "Detected / partial / not in scan / unverified." },
          { title: "Honest limits", text: "What static HTML cannot see (consent, deferred GTM, server-side)." },
        ],
    limitsTitle: he ? "מכסות ומגבלות" : "Quotas & limits",
    limits: he
      ? [
          "עד 5 בדיקות ליום למבקר לכל כלי (מכסה נפרדת מכלי בדיקת האתר).",
          "עד 3 עמודים / 5 בקשות / 18 שניות לסריקה (בכלי מוכנות לפניות; כאן עמוד אחד).",
          "תוצאה זהה לכתובת נשמרת ב-cache ל-60 דקות ללא צריכת מכסה.",
          "אין קריאות API בתשלום ואין שליחת אירועי המרה לאתר הנבדק.",
        ]
      : [
          "Up to 5 checks per visitor per day per tool (separate from the site visibility tool).",
          "Lead tool: up to 3 pages / 5 requests / 18s; tag check: one HTML fetch.",
          "Identical URL results cached 60 minutes without using daily quota.",
          "No paid APIs and no conversion events sent to the scanned site.",
        ],
    resultsTitle: he ? "פרשנות התוצאות" : "Reading results",
    resultsBody: he
      ? "זיהוי GTM לא אומר ש-GA4 פעיל. «לא זוהה» לא אומר שלא מותקן — רק שלא נראה ב-HTML שנסרק."
      : "GTM detected does not mean GA4 is active. “Not found” means not in scanned HTML, not necessarily absent.",
    relatedLinks: [
      {
        label: he ? "בדיקת מוכנות לפניות" : "Lead readiness check",
        href: he ? TOOL_LEAD_READINESS_HE_PATH : TOOL_LEAD_READINESS_EN_PATH,
      },
      { label: he ? "ניהול קמפיינים" : "Google Ads services", href: localizeHref("/google-ads/", locale) },
    ],
    faqTitle: "FAQ",
    faq: he
      ? [
          {
            question: "האם הבדיקה שולחת אירועים?",
            answer: "לא. נטען HTML בלבד — בלי לחיצות, טפסים או אירועי המרה.",
          },
          {
            question: "למה Meta מופיע כ«לא זוהה» למרות שיש לי פיקסל?",
            answer: "תגים שנטענים רק אחרי באנר עוגיות או דרך GTM עלולים לא להופיע בבדיקה סטטית.",
          },
        ]
      : [
          {
            question: "Does this fire tracking events?",
            answer: "No. Only HTML is fetched — no clicks, forms, or conversion events.",
          },
          {
            question: "Why is Meta “not found” when I use a pixel?",
            answer: "Tags loaded after consent or via GTM may be missing from static HTML.",
          },
        ],
    ctaTitle: he ? "האם אתם מודדים נכון את תוצאות הפרסום שלכם?" : "Are you measuring campaigns correctly?",
    ctaBody: he
      ? "צוות ADWRKS 365 מסייע בהטמעת מערכות מדידה, הגדרת המרות ושיפור ניתוח קמפיינים ממומנים."
      : "ADWRKS 365 helps implement measurement, conversion setup, and paid campaign analytics.",
    ctaPrimary: he ? "לייעוץ בנושא מעקב המרות" : "Conversion tracking consult",
    ctaPrimaryHref: localizeHref("/contact-us/", locale),
    ctaSecondary: he ? "לשירותי ניהול קמפיינים" : "Campaign management",
    ctaSecondaryHref: localizeHref("/google-ads/", locale),
    ui: {
      urlLabel: he ? "כתובת אתר לבדיקה" : "Website URL",
      urlHint: he ? "https://example.com" : "https://example.com",
      submit: he ? "בדקו תגים" : "Check tags",
      loading: he ? "סורקים…" : "Scanning…",
      remaining: he ? "נותרו {count} מתוך {limit} בדיקות היום" : "{count} of {limit} checks left today",
      errorInvalidUrl: he ? "כתובת לא תקינה" : "Invalid URL",
      errorLimit: he ? "הגעתם למכסה היומית ({limit})" : "Daily limit reached ({limit})",
      errorGeneric: he ? "הבדיקה נכשלה — נסו שוב" : "Scan failed — try again",
      errorUnavailable: he ? "השירות אינו זמין כרגע" : "Service unavailable",
    },
  };
}

function lead(locale: Locale): Wave2ScanToolCopy {
  const he = locale === "he";
  return {
    title: he ? "בדיקת מוכנות אתר לקבלת פניות" : "Lead readiness check",
    seoTitle: he
      ? "בדיקת מוכנות לקבלת פניות בחינם | ADWRKS 365"
      : "Free lead readiness website check | ADWRKS 365",
    seoDescription: he
      ? "בדקו טלפון, וואטסאפ, טפסים, CTA ונתיבי פנייה באתר — בלי לשלוח פניות אמיתיות."
      : "Check phone, WhatsApp, forms, CTAs, and contact paths — without submitting real leads.",
    intro: he
      ? "הכלי מזהה דרכי יצירת קשר ומסלולי פנייה בדפים שנסרקו, ומתאים את ההערכה לסוג האתר (תדמית, שירותים, נחיתה, חנות)."
      : "The tool finds contact paths on scanned pages and adapts guidance to site type (brochure, services, landing, store).",
    howTitle: he ? "איך זה עובד?" : "How it works",
    howStepCards: he
      ? [
          { title: "כתובת", text: "בחרו דף בית או נחיתה." },
          { title: "סריקה מוגבלת", text: "עד 3 עמודים — כולל קישור ליצירת קשר אם קיים." },
          { title: "דוח פעולה", text: "סיכום, ציון מוכנות אוטומטי ושלושה צעדי שיפור." },
        ]
      : [
          { title: "URL", text: "Choose homepage or landing page." },
          { title: "Bounded scan", text: "Up to 3 pages — including a contact link if present." },
          { title: "Action report", text: "Summary, automated readiness score, top three improvements." },
        ],
    whatYouGetTitle: he ? "מה בדוח?" : "Report includes",
    whatYouGet: he
      ? [
          { title: "סוג אתר", text: "תדמית, שירותים, נחיתה, חנות או כללי." },
          { title: "ערוצי פנייה", text: "טלפון, וואטסאפ, אימייל, טופס, CTA, רכישה." },
          { title: "שלושה ממצאים", text: "חיזוקים ושיפורים מעשיים — בלי מספרים מומצאים." },
        ]
      : [
          { title: "Site type", text: "Brochure, services, landing, store, or general." },
          { title: "Channels", text: "Phone, WhatsApp, email, forms, CTAs, purchase path." },
          { title: "Top three", text: "Strengths and fixes — no invented revenue or lead counts." },
        ],
    limitsTitle: he ? "מכסות ומגבלות" : "Quotas & limits",
    limits: he
      ? [
          "עד 5 בדיקות ליום למבקר לכל כלי.",
          "עד 3 עמודים, 5 בקשות HTTP, 18 שניות — אין שליחת טפסים.",
          "ציון המוכנות הוא הערכה אוטומטית — לא שיעור המרה.",
          "cache ל-60 דקות לכתובת זהה.",
        ]
      : [
          "Up to 5 checks per visitor per day per tool.",
          "Max 3 pages, 5 HTTP requests, 18 seconds — no form submits.",
          "Readiness score is automated — not a real conversion rate.",
          "10-minute cache for identical URLs.",
        ],
    resultsTitle: he ? "ציון מוכנות" : "Readiness score",
    resultsBody: he
      ? "הציון מבוסס על נוכחות ערוצי פנייה ונגישות בסיסית — לא על כמות לידים אמיתית."
      : "Score reflects contact channels and basic UX signals — not actual lead volume.",
    relatedLinks: [
      {
        label: he ? "בדיקת תגי מדידה" : "Tracking tag check",
        href: he ? TOOL_TRACKING_TAGS_HE_PATH : TOOL_TRACKING_TAGS_EN_PATH,
      },
      { label: he ? "בדיקת מהירות" : "Speed test", href: he ? TOOL_PAGESPEED_HE_PATH : TOOL_PAGESPEED_EN_PATH },
    ],
    faqTitle: "FAQ",
    faq: he
      ? [
          {
            question: "האם הכלי שולח פניות?",
            answer: "לא. רק ניתוח HTML — בלי שליחת טפסים.",
          },
          {
            question: "למה חנות בלי טופס לא מקבלת ציון נמוך?",
            answer: "אתרי חנות מקבלים נקודות על נתיב רכישה — המטרה אינה בהכרח השארת פרטים.",
          },
        ]
      : [
          {
            question: "Does this submit leads?",
            answer: "No. HTML analysis only — no form posts.",
          },
          {
            question: "Why isn’t a store penalized without a form?",
            answer: "Stores earn credit for purchase paths — goals differ from lead-gen sites.",
          },
        ],
    ctaTitle: he ? "האתר שלכם יכול לייצר יותר פניות?" : "Could your site generate more leads?",
    ctaBody: he
      ? "אנחנו מסייעים לשפר חוויית משתמש, דפי נחיתה ותהליכי קבלת פניות באתר."
      : "We help improve UX, landing pages, and on-site lead capture.",
    ctaPrimary: he ? "לייעוץ מקצועי לשיפור האתר" : "Website improvement consult",
    ctaPrimaryHref: localizeHref("/contact-us/", locale),
    ctaSecondary: he ? "לשירותי בניית אתרים ודפי נחיתה" : "Website & landing pages",
    ctaSecondaryHref: localizeHref("/website-building/", locale),
    ui: {
      urlLabel: he ? "כתובת אתר" : "Website URL",
      urlHint: "https://example.com",
      submit: he ? "בדקו מוכנות" : "Check readiness",
      loading: he ? "סורקים…" : "Scanning…",
      remaining: he ? "נותרו {count} מתוך {limit} בדיקות היום" : "{count} of {limit} checks left today",
      errorInvalidUrl: he ? "כתובת לא תקינה" : "Invalid URL",
      errorLimit: he ? "הגעתם למכסה היומית ({limit})" : "Daily limit reached ({limit})",
      errorGeneric: he ? "הבדיקה נכשלה" : "Scan failed",
      errorUnavailable: he ? "השירות אינו זמין" : "Service unavailable",
    },
  };
}

export function getTrackingTagsToolCopy(locale: Locale) {
  return tracking(locale);
}

export function getLeadReadinessToolCopy(locale: Locale) {
  return lead(locale);
}