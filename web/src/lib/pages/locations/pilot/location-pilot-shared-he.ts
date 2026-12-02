/**
 * Shared pilot modules (agency-wide). Source of truth remains tel-aviv-pilot-he for parity with prod TA.
 */
export {
  TEL_AVIV_PILOT_VALUE,
  TEL_AVIV_PILOT_SERVICES,
  TEL_AVIV_PILOT_BUSINESS_TYPES,
  TEL_AVIV_PILOT_PROCESS,
  TEL_AVIV_PILOT_SITE_CHECK,
  TEL_AVIV_PILOT_TRUST,
  TEL_AVIV_PILOT_TESTIMONIALS,
  TEL_AVIV_PILOT_POPUP,
} from "./tel-aviv-pilot-he";

export const LOCATION_PILOT_SERVICE_CARDS = [
  {
    title: "פרסום ממומן בגוגל – Google Ads",
    text: "קמפיינים לקהל שמחפש אתכם עכשיו, עם מדידת פניות ובקרה על תקציב הפרסום.",
    href: "/google-ads/",
    icon: "ads",
  },
  {
    title: "קידום אורגני בגוגל – SEO",
    text: "שיפור נראות האתר בתוצאות החיפוש — טכני, תוכן ומבנה — לטווח ארוך.",
    href: "/seo/",
    icon: "seo",
  },
  {
    title: "קידום במנועי חיפוש מבוססי AI – AEO / GEO",
    text: "חיזוק מבנה, תוכן וסמכות דיגיטלית — בלי הבטחות למיקום או להמלצה ב-AI.",
    href: "/seo-2026-ai-answers/",
    icon: "ai",
  },
  {
    title: "פרסום בפייסבוק ובאינסטגרם",
    text: "קמפיינים לחשיפה, פניות וחיזוק מותג ב-Meta, בהתאמה לקהל ולמטרה.",
    href: "/social-media-management/",
    icon: "social",
  },
  {
    title: "בניית אתרים ודפי נחיתה",
    text: "אתרים מהירים ומותאמים למובייל, עם דגש על חוויית משתמש והמרות.",
    href: "/website-building/",
    icon: "web",
  },
  {
    title: "מדידה, אנליטיקה ואופטימיזציה",
    text: "מעקב אחר תנועה, פניות והמרות — כדי לשפר ביצועים באופן שוטף.",
    href: "/seo/",
    icon: "analytics",
  },
] as const satisfies import("./location-pilot-types").PilotServiceCard[];

export const LOCATION_PILOT_VALUE_SHELL = {
  title: "שיווק מקצועי. מחיר הוגן. יותר ערך לעסק שלכם.",
  leadParagraph:
    "ב-ADWRKS 365 אנו מאמינים ששיווק דיגיטלי מקצועי צריך להיות נגיש לעסקים בכל גודל. אנו משלבים ניסיון, כלים מתקדמים, ליווי אישי ומחירים תחרותיים, במטרה להפיק יותר מתקציב השיווק שלכם – בלי להתפשר על איכות השירות.",
  tagline: "משקיעים בשיווק שלכם – לא בהוצאות מיותרות.",
  pricingHref: "/מחירון-שיווק-דיגיטלי/",
  pricingCta: "למחירון השירותים",
} as const;