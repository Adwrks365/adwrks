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
  benefitsTitle: string;
  benefits: ToolStepCard[];
  limitsTitle: string;
  limits: string[];
  limitsTechnical?: string[];
  resultsTitle: string;
  resultsBody: string;
  relatedLinks: { label: string; href: string }[];
  faqTitle: string;
  faq: ToolFaqItem[];
  ctaEyebrow: string;
  ctaTitle: string;
  ctaBody: string;
  ctaMicro?: string;
  ctaPrimary: string;
  ctaPrimaryHref: string;
  ctaSecondary: string;
  ctaSecondaryHref: string;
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
      ? "גלו אילו מערכות מדידה ופרסום מופיעות בקוד האתר — GA4, GTM, Meta ועוד. בדיקה מהירה לבעלי עסקים, בלי שליחת אירועים."
      : "See which measurement and ad platforms appear in your site code — GA4, GTM, Meta, and more. Quick check for business owners, no events fired.",
    intro: he
      ? "הכלי סורק את קוד האתר הראשוני ומזהה סימנים של מערכות מדידה ופרסום. התוצאה עוזרת להבין אם הגדרות הבסיס קיימות בקוד — לא אם כל המרה נמדדת בפועל."
      : "The tool scans initial site code for measurement and advertising signatures. Results show whether basics appear in code — not whether every conversion is actually tracked.",
    howTitle: he ? "איך זה עובד?" : "How it works",
    howStepCards: he
      ? [
          { title: "הזינו כתובת", text: "דף הבית או עמוד נחיתה מייצג." },
          { title: "סריקה אוטומטית", text: "ניתוח HTML וקבצי JavaScript מאותו דומיין — בלי הרצת דפדפן ציבורי." },
          { title: "דוח מסודר", text: "לכל מערכת: סטטוס, הסבר, ראיה ומזהה כשזוהה בבטחה." },
        ]
      : [
          { title: "Enter a URL", text: "Homepage or a representative landing page." },
          { title: "Automated scan", text: "HTML plus same-origin JavaScript bundles — no public headless browser." },
          { title: "Structured report", text: "Per platform: status, explanation, evidence, and ID when confidently found." },
        ],
    whatYouGetTitle: he ? "מה מקבלים בבדיקה?" : "What’s in the report?",
    whatYouGet: he
      ? [
          { title: "11 מערכות נתמכות", text: "GA4, GTM, Google Ads, Meta, TikTok, LinkedIn, Pinterest, Hotjar, Clarity, Cookiebot/CMP ועוד." },
          { title: "סטטוסים ברורים", text: "זוהתה בקוד · זוהו סימנים · לא זוהתה בבדיקה · לא ניתן לאמת." },
          { title: "שקיפות מלאה", text: "תגים שנטענים רק אחרי באנר עוגיות או בסקריפט חיצוני עשויים להופיע כחלקיים או לא זוהו." },
        ]
      : [
          { title: "11 supported platforms", text: "GA4, GTM, Google Ads, Meta, TikTok, LinkedIn, Pinterest, Hotjar, Clarity, Cookiebot/CMP, and more." },
          { title: "Clear statuses", text: "Detected in code · partial signals · not in scan · could not verify." },
          { title: "Honest limits", text: "Tags loaded only after consent or from external scripts may show as partial or not found." },
        ],
    benefitsTitle: he ? "למה זה חשוב לעסק?" : "Why it matters",
    benefits: he
      ? [
          { title: "תקציב פרסום מדויק", text: "בלי מדידה נכונה קשה לדעת אילו קמפיינים מייצרים פניות אמיתיות." },
          { title: "דיווח להנהלה", text: "מזהי GA4 ו-Google Ads בקוד הם תנאי בסיס לדוחות אמינים." },
          { title: "ציות ועוגיות", text: "זיהוי CMP עוזר להבין אם תגים ממתינים להסכמה לפני טעינה." },
        ]
      : [
          { title: "Smarter ad spend", text: "Without solid measurement it’s hard to see which campaigns drive real inquiries." },
          { title: "Leadership reporting", text: "GA4 and Google Ads IDs in code are a baseline for trustworthy reports." },
          { title: "Consent awareness", text: "Seeing a CMP helps explain tags that load only after users accept cookies." },
        ],
    limitsTitle: he ? "מגבלות והגינות" : "Limits & fairness",
    limits: he
      ? [
          "ניתן לבצע עד 5 בדיקות חינמיות ביום בכל כלי (מכסה נפרדת מבדיקת הנראות).",
          "הכלי בודק עד שלושה עמודים מרכזיים באתר כדי לזהות מערכות מדידה (בכלי מוכנות לפניות); בדיקת התגים מתמקדת בעמוד שהזנתם ובקבצי JS מאותו אתר.",
          "תוצאה זהה לאותה כתובת נשמרת במטמון ולא צורכת מכסה נוספת למשך שעה.",
          "אין שליחת אירועי המרה, אין מילוי טפסים ואין קריאות API בתשלום לאתר הנבדק.",
        ]
      : [
          "Up to 5 free checks per visitor per day per tool (separate from the visibility check).",
          "The lead tool scans up to three key pages for contact paths; the tag tool focuses on your URL and same-origin JS bundles.",
          "Identical URLs reuse cached results for about an hour without spending another daily check.",
          "No conversion events, no form submits, and no paid API calls against the scanned site.",
        ],
    limitsTechnical: he
      ? ["מקסימום 5 בקשות HTTP ו-18 שניות לסריקת מוכנות לפניות.", "מטמון שרת: 60 דקות לכתובת זהה."]
      : ["Lead scan: max 5 HTTP requests and 18 seconds.", "Server cache: 60 minutes per identical URL."],
    resultsTitle: he ? "איך קוראים את התוצאות?" : "How to read results",
    resultsBody: he
      ? "«זוהתה בקוד» אומר שנמצאה חתימה ב-HTML או בקובץ JS שנסרק. «זוהו סימנים» מרמז על מזהה בבאנדל בלי אימות טעינת gtag בדף. GTM לבדו לא אומר ש-GA4 פעיל. «לא זוהתה בבדיקה» אינה אומרת שהמערכת לא מותקנת — רק שלא נראתה בסריקה הסטטית."
      : "“Detected in code” means a signature in HTML or a scanned JS bundle. “Partial signals” suggests an ID in a bundle without confirming gtag loaded on the page. GTM alone doesn’t prove GA4 is active. “Not in this scan” doesn’t mean the tool isn’t installed — only that static analysis didn’t see it.",
    relatedLinks: [
      {
        label: he ? "בדיקת מוכנות לפניות" : "Lead readiness check",
        href: he ? TOOL_LEAD_READINESS_HE_PATH : TOOL_LEAD_READINESS_EN_PATH,
      },
      { label: he ? "ניהול קמפיינים" : "Google Ads services", href: localizeHref("/google-ads/", locale) },
    ],
    faqTitle: he ? "שאלות נפוצות" : "FAQ",
    faq: he
      ? [
          {
            question: "האם הבדיקה שולחת אירועים לאתר שלי?",
            answer: "לא. נטען קוד האתר לניתוח בלבד — בלי לחיצות, טפסים או אירועי המרה.",
          },
          {
            question: "למה Meta מופיע «לא זוהתה בבדיקה» למרות שיש לי פיקסל?",
            answer: "פיקסלים שנטענים רק אחרי הסכמה לעוגיות, דרך GTM או מ-JavaScript דחוי, עלולים לא להופיע ב-HTML הראשוני.",
          },
          {
            question: "מה ההבדל בין «זוהתה בקוד» ל«זוהו סימנים»?",
            answer: "זיהוי בקוד ראשי חזק יותר. סימנים בבאנדל JS מעידים על מזהה בפרויקט — לא על אימות שליחת נתונים.",
          },
          {
            question: "האם הבדיקה רואה תגים שנטענים רק בדפדפן?",
            answer: "רק אם המזהה מופיע ב-HTML או בקבצי JS מאותו דומיין שנמשכו במסגרת הסריקה. טעינה אחרי אינטראקציה בדפדפן אינה מדומה.",
          },
          {
            question: "כמה עמודים נבדקים?",
            answer: "בכלי התגים — העמוד שהזנתם ובקשות מוגבלות לסקריפטים מאותו אתר. בכלי מוכנות לפניות — עד שלושה עמודים מרכזיים.",
          },
          {
            question: "מתי כדאי לפנות למומחה?",
            answer: "כאשר יש פער בין מה שאתם יודעים שמותקן לבין הדוח, או לפני השקת קמפיין חדש שדורש המרות מאומתות.",
          },
          {
            question: "למה התוצאה זהה כשאני בודק שוב?",
            answer: "תוצאה לאותה כתובת עשויה להישמר במטמון כשעה כדי לא לבזבז מכסה יומית על אותה בדיקה.",
          },
          {
            question: "האם הכלי מתאים לאתרי חנות?",
            answer: "כן. מזהים GTM, GA4, Google Ads, Meta ומערכות נפוצות גם בחנויות — עם אותן מגבלות סריקה סטטית.",
          },
        ]
      : [
          {
            question: "Does this send tracking events to my site?",
            answer: "No. We fetch code for analysis only — no clicks, forms, or conversion events.",
          },
          {
            question: "Why is Meta “not in this scan” when I use a pixel?",
            answer: "Pixels loaded after consent, via GTM, or from deferred JavaScript may be missing from initial HTML.",
          },
          {
            question: "What’s the difference between “detected in code” and “partial signals”?",
            answer: "Code detection is stronger. Bundle signals show an ID in your project — not verified data sending.",
          },
          {
            question: "Can you see tags that load only in the browser?",
            answer: "Only if the ID appears in HTML or same-origin JS bundles fetched during the scan. Post-interaction loads aren’t simulated.",
          },
          {
            question: "How many pages are checked?",
            answer: "Tag tool: your URL plus limited same-origin scripts. Lead tool: up to three key pages.",
          },
          {
            question: "When should I talk to an expert?",
            answer: "When the report doesn’t match what you know is installed, or before a major campaign that needs verified conversions.",
          },
          {
            question: "Why do I get the same result again?",
            answer: "Identical URLs may be cached for about an hour so repeat checks don’t spend your daily quota.",
          },
          {
            question: "Does this work for online stores?",
            answer: "Yes. GTM, GA4, Google Ads, Meta, and common platforms are detected on stores — with the same static limits.",
          },
        ],
    ctaEyebrow: he ? "מדידה וקמפיינים" : "Measurement & campaigns",
    ctaTitle: he ? "האם אתם מודדים נכון את תוצאות הפרסום שלכם?" : "Are you measuring campaigns correctly?",
    ctaBody: he
      ? "צוות ADWRKS 365 מסייע בהטמעת מערכות מדידה, הגדרת המרות ושיפור ניתוח קמפיינים ממומנים."
      : "ADWRKS 365 helps implement measurement, conversion setup, and paid campaign analytics.",
    ctaMicro: he ? "ייעוץ ללא התחייבות — נשמח לעזור לפרש את הדוח ולהמשיך הלאה." : "No obligation — we can help interpret your report and plan next steps.",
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
      ? "בדקו טלפון, וואטסאפ, טפסים, עמודי יצירת קשר וכפתורי פעולה — בלי לשלוח פניות אמיתיות. ציון מוכנות ופירוט שקוף."
      : "Check phone, WhatsApp, forms, contact pages, and CTAs — without real submissions. Readiness score with transparent breakdown.",
    intro: he
      ? "הכלי בודק עד שלושה עמודים מרכזיים באתר כדי לזהות דרכי יצירת קשר ומסלולי פנייה. הציון משקף נוכחות ונגישות בסיסית — לא כמה לידים באמת הגיעו."
      : "The tool checks up to three key pages for contact paths and CTAs. The score reflects presence and basic accessibility — not how many leads you actually receive.",
    howTitle: he ? "איך זה עובד?" : "How it works",
    howStepCards: he
      ? [
          { title: "הזינו כתובת", text: "דף הבית או נחיתה מייצג." },
          { title: "סריקה ממוקדת", text: "עד שלושה עמודים — כולל קישור ליצירת קשר כשמזוהה בתפריט." },
          { title: "דוח פעולה", text: "ציון, פירוט משקלים, חוזקות, ממצאים והמלצות ממוקדות." },
        ]
      : [
          { title: "Enter a URL", text: "Homepage or representative landing page." },
          { title: "Focused scan", text: "Up to three pages — including a contact link when found in navigation." },
          { title: "Action report", text: "Score, weighted breakdown, strengths, issues, and targeted recommendations." },
        ],
    whatYouGetTitle: he ? "מה מקבלים בבדיקה?" : "What’s in the report?",
    whatYouGet: he
      ? [
          { title: "סוג אתר", text: "שירותים, תדמית, נחיתה, חנות או כללי — כדי להתאים ציפיות." },
          { title: "ערוצי פנייה", text: "הבחנה בין קישור tel: אמיתי לבין מספר טקסט, וואטסאפ, טופס, אימייל ועוד." },
          { title: "פירוט ציון", text: "כל רכיב עם נקודות שהושגו ומקסימום — בלי להציג אתר «מושלם» רק כי יש טלפון." },
        ]
      : [
          { title: "Site type", text: "Services, brochure, landing, store, or general — so expectations match reality." },
          { title: "Contact channels", text: "Distinguishes real tel: links from plain text, plus WhatsApp, forms, email, and more." },
          { title: "Score breakdown", text: "Each component shows points earned vs max — no fake “perfect” from a phone alone." },
        ],
    benefitsTitle: he ? "יתרונות הבדיקה" : "Benefits",
    benefits: he
      ? [
          { title: "פחות פניות אבודות", text: "מבקרים שנתקעים בלי דרך ליצור קשר — עוזבים." },
          { title: "החלטות שיווק", text: "דף נחיתה בלי CTA ברור מבזבז תקציב פרסום." },
          { title: "שפה משותפת", text: "דוח שאפשר להעביר למפתח או לסוכנות עם רשימת ממצאים ממוקדת." },
        ]
      : [
          { title: "Fewer lost inquiries", text: "Visitors who can’t find a contact path leave." },
          { title: "Marketing decisions", text: "A landing page without a clear CTA wastes ad spend." },
          { title: "Shared language", text: "A report you can hand to a developer or agency with focused findings." },
        ],
    limitsTitle: he ? "מגבלות והגינות" : "Limits & fairness",
    limits: he
      ? [
          "ניתן לבצע עד 5 בדיקות חינמיות ביום בכל כלי.",
          "הכלי בודק עד שלושה עמודים מרכזיים באתר כדי לזהות דרכי יצירת קשר או מערכות מדידה.",
          "ציון המוכנות הוא הערכה אוטומטית לפי אותות בדפים שנסרקו — לא שיעור המרה ולא איכות שירות.",
          "אין שליחת טפסים, אין מילוי פניות ואין מדידת זמן מענה.",
        ]
      : [
          "Up to 5 free checks per visitor per day per tool.",
          "Scans up to three key pages on your site for contact paths.",
          "The readiness score is automated from scanned pages only — not conversion rate or service quality.",
          "No form submits, no test leads, and no response-time measurement.",
        ],
    limitsTechnical: he
      ? ["מקסימום 5 בקשות HTTP ו-18 שניות לסריקה.", "מטמון שרת: 60 דקות לכתובת זהה."]
      : ["Max 5 HTTP requests and 18 seconds per scan.", "Server cache: 60 minutes per identical URL."],
    resultsTitle: he ? "ציון מוכנות בסיסית לקבלת פניות" : "Basic lead-readiness score",
    resultsBody: he
      ? "הציון מורכב מבסיס ונקודות לערוצים שנמצאו (טלפון, וואטסאפ, אימייל, טופס, עמוד יצירת קשר וכו'). בחנות ניתנות נקודות על נתיב רכישה. גם 100/100 משמעו רק שהאתר עומד בקריטריונים שנבדקו בסריקה — לא איכות טפסים, המרות או UX מלא."
      : "The score combines a base plus points for channels found (phone, WhatsApp, email, forms, contact page, etc.). Stores can earn purchase-path credit. Even 100/100 only means the automated checks passed — not form quality, conversions, or full UX.",
    relatedLinks: [
      {
        label: he ? "בדיקת תגי מדידה" : "Tracking tag check",
        href: he ? TOOL_TRACKING_TAGS_HE_PATH : TOOL_TRACKING_TAGS_EN_PATH,
      },
      { label: he ? "בדיקת מהירות" : "Speed test", href: he ? TOOL_PAGESPEED_HE_PATH : TOOL_PAGESPEED_EN_PATH },
    ],
    faqTitle: he ? "שאלות נפוצות" : "FAQ",
    faq: he
      ? [
          {
            question: "האם הכלי שולח פניות?",
            answer: "לא. רק ניתוח קוד HTML — בלי ללחוץ «שלח» בטופס.",
          },
          {
            question: "למה חנות יכולה לקבל ציון גבוה בלי טופס?",
            answer: "באתרי חנות נבדק גם נתיב רכישה/סל — המטרה לא תמיד השארת פרטים.",
          },
          {
            question: "מה ההבדל בין חוזקות להמלצות?",
            answer: "חוזקות = מה שנמצא. המלצות = צעדים מעשיים רק כשיש ממצא שדורש טיפול.",
          },
          {
            question: "למה סווג אתרי ספא כ«כללי»?",
            answer: "כשחסרים אותות שירות מספיקים (מילות מפתח, טופס, מבנה תפריט) הסיווג נשאר זהיר — אפשר לעדכן תוכן שמבהיר שירותים.",
          },
          {
            question: "למה הציון ירד בגלל טופס?",
            answer: "ייתכן שלא זוהו תוויות לשדות בטופס שנמצא — זה משפיע על נקודות נגישות, לא על קיום הטופס.",
          },
          {
            question: "כמה עמודים נסרקים בפועל?",
            answer: "עד שלושה, לפי דף הכניסה, קישור ליצירת קשר ועמוד בית אם רלוונטי — הרשימה מופיעה בדוח.",
          },
          {
            question: "מתי כדאי בדיקה מקצועית נוספת?",
            answer: "לפני קמפיין יקר, אחרי רדיזיין, או כשאחוז הנפילה בטופס גבוה בניתוח המרות.",
          },
          {
            question: "האם זה תחליף לבדיקת נגישות מלאה?",
            answer: "לא. נבדקות רק אותות בסיסיים — לא תקן נגישות מלא ולא חוויית מובייל מקיפה.",
          },
        ]
      : [
          {
            question: "Does this submit leads?",
            answer: "No. HTML analysis only — we never press submit on your forms.",
          },
          {
            question: "Why can a store score high without a form?",
            answer: "Stores are judged on purchase/cart paths too — goals differ from lead-gen sites.",
          },
          {
            question: "Strengths vs recommendations?",
            answer: "Strengths are what we found. Recommendations are practical steps only when something needs action.",
          },
          {
            question: "Why was a spa classified as general?",
            answer: "Without enough service signals (keywords, form, nav structure) classification stays cautious.",
          },
          {
            question: "Why did a form lower the score?",
            answer: "Missing field labels on a detected form can reduce accessibility points — the form still counts as found.",
          },
          {
            question: "How many pages are actually scanned?",
            answer: "Up to three — listed in the report from entry, contact link, and home when relevant.",
          },
          {
            question: "When is a pro review worth it?",
            answer: "Before an expensive campaign, after a redesign, or when form drop-off is high in analytics.",
          },
          {
            question: "Is this a full accessibility audit?",
            answer: "No. Only basic signals — not full WCAG or comprehensive mobile UX testing.",
          },
        ],
    ctaEyebrow: he ? "פניות מאתר" : "Website leads",
    ctaTitle: he ? "האתר שלכם יכול לייצר יותר פניות?" : "Could your site generate more leads?",
    ctaBody: he
      ? "אנחנו מסייעים לשפר חוויית משתמש, דפי נחיתה ותהליכי קבלת פניות באתר."
      : "We help improve UX, landing pages, and on-site lead capture.",
    ctaMicro: he ? "ייעוץ מקצועי — מתאימים את הפתרון לסוג העסק ולערוצי הפנייה שלכם." : "Professional consult — tailored to your business and contact channels.",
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