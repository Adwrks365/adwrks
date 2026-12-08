import type { Locale } from "@/i18n/routing";
import {
  TOOL_AD_BUDGET_EN_PATH,
  TOOL_AD_BUDGET_HE_PATH,
  TOOL_CPL_EN_PATH,
  TOOL_CPL_HE_PATH,
  TOOL_ROAS_EN_PATH,
  TOOL_ROAS_HE_PATH,
  TOOL_ROI_EN_PATH,
  TOOL_ROI_HE_PATH,
  TOOL_WEBSITE_COST_EN_PATH,
  TOOL_WEBSITE_COST_HE_PATH,
} from "./paths";
import { localizeHref, type MarketingToolCopy } from "./marketing-tool-copy";

function withLocaleLinks(copy: MarketingToolCopy, locale: Locale): MarketingToolCopy {
  return {
    ...copy,
    relatedLinks: copy.relatedLinks.map((l) => ({ ...l, href: localizeHref(l.href, locale) })),
    ctaHref: localizeHref(copy.ctaHref, locale),
  };
}

const WEBSITE_COST_HE: MarketingToolCopy = {
  title: "מחשבון עלות בניית אתר",
  seoTitle: "מחשבון עלות בניית אתר — אומדן מחיר | ADWRKS 365",
  seoDescription:
    "אומדן עלות לדף נחיתה, אתר תדמית ואתר בעמוד אחד לפי מחירון ADWRKS — מחירי התחלה לפני מע״מ, לא הצעה מחייבת.",
  intro:
    "בחרו סוג אתר לפי מחירי ההתחלה המאושרים שלנו וקבלו טווח מחיר ראשוני. פריטים כמו חנות, שפות נוספות או אינטגרציות מסומנים להצעת מחיר מותאמת — בלי להמציא מחירים.",
  audienceTitle: "למי מתאים?",
  audienceItems: [
    "יזמים שמתכננים דף נחיתה או אתר תדמית",
    "עסקים שרוצים לדעת נקודת פתיחה לפני שיחת ייעוץ",
    "מי שמשווה בין דף נחיתה, אתר בעמוד אחד ואתר עד חמישה עמודים",
  ],
  howTitle: "איך משתמשים?",
  howStepCards: [
    { title: "סוג אתר", text: "בוחרים חבילה אחת ממחירון בניית האתרים — מחירי התחלה מאושרים." },
    { title: "היקף נוסף", text: "מסמנים צרכים שדורשים הצעה (חנות, שפות, אינטגרציות) — ללא שינוי בסכום." },
    { title: "אומדן ו-CTA", text: "רואים סכום התחלתי לפני מע״מ ופונים להצעת מחיר מותאמת." },
  ],
  limitsTitle: "מגבלות",
  limits: [
    "אומדן בלבד — לא חוזה ולא הצעת מחיר מחייבת.",
    "המחירים לפני מע״מ, כפי שמופיע במחירון השירותים.",
    "חנות אונליין והיקפים מורכבים דורשים הצעה אישית.",
  ],
  formulaTitle: "מקור המחירים",
  formulaBody:
    "הסכום הוא סכום מחירי ההתחלה של השירותים שבחרתם ממחירון ADWRKS (דף נחיתה, אתר בעמוד אחד, אתר תדמית עד 5 עמודים). אין תוספת מחיר לפריטים שלא מופיעים במחירון.",
  exampleTitle: "דוגמה",
  exampleBody:
    "בחירה באתר תדמית (החל מ־3,000 ₪ לפני מע״מ) מציגה אומדן של 3,000 ₪. סימון «חנות אונליין» מוסיף הערה שהמחיר ייקבע בהצעה — לא מוסיף סכום למחשבון.",
  relatedTitle: "כלים ושירותים קשורים",
  relatedLinks: [
    { label: "מחשבון ROI לפרסום", href: TOOL_ROI_HE_PATH },
    { label: "בניית אתרים", href: "/website-building/" },
    { label: "מחירון שיווק דיגיטלי", href: "/pricing-digital-marketing/" },
  ],
  faqTitle: "שאלות נפוצות",
  faq: [
    {
      question: "האם המחיר כולל מע״מ?",
      answer: "לא. המחירים במחשבון הם לפני מע״מ, כפי שמוגדר במחירון.",
    },
    {
      question: "האם אפשר לשלב כמה חבילות?",
      answer: "במחשבון זה בוחרים חבילת בסיס אחת לאומדן. שילובים מורכבים — בייעוץ.",
    },
  ],
  ctaTitle: "רוצים הצעת מחיר מדויקת?",
  ctaBody: "נכין הצעה לפי מספר עמודים, תוכן, עיצוב ואינטגרציות.",
  ctaButton: "הצעת מחיר לבניית אתר",
  ctaHref: "/website-building/",
};

const WEBSITE_COST_EN: MarketingToolCopy = {
  ...WEBSITE_COST_HE,
  title: "Website build cost calculator",
  seoTitle: "Website cost calculator — starting estimate | ADWRKS 365",
  seoDescription:
    "Estimate landing page, one-page, and corporate site starting prices from the ADWRKS list — before VAT, non-binding.",
  intro:
    "Pick a site type from our approved starting prices for a first estimate. Store, languages, or integrations are flagged for a tailored quote — no invented prices.",
  audienceTitle: "Who is it for?",
  audienceItems: [
    "Founders planning a landing page or brochure site",
    "Businesses wanting a starting point before a consultation",
    "Anyone comparing landing, one-page, and up-to-5-page packages",
  ],
  howTitle: "How to use it",
  howStepCards: [
    { title: "Site type", text: "Choose one website package from our approved starting prices." },
    { title: "Extra scope", text: "Mark needs that require a quote (store, languages, integrations)." },
    { title: "Estimate & CTA", text: "See a before-VAT starting total and request a tailored quote." },
  ],
  limitsTitle: "Limits",
  limits: [
    "Estimate only — not a contract or binding quote.",
    "Prices exclude VAT, per the service price list.",
    "E-commerce and complex scope need a personal quote.",
  ],
  formulaTitle: "Price source",
  formulaBody:
    "The total sums starting prices you select from the ADWRKS list (landing, one-page, corporate up to 5 pages). Items not on the list are not priced here.",
  exampleTitle: "Example",
  exampleBody:
    "Selecting corporate site (from ₪3,000 before VAT) shows ₪3,000. Checking “online store” adds a note that pricing will be quoted — it does not add to the total.",
  relatedTitle: "Related tools & services",
  relatedLinks: [
    { label: "Advertising ROI calculator", href: TOOL_ROI_EN_PATH },
    { label: "Website building", href: "/website-building/" },
    { label: "Pricing", href: "/pricing-digital-marketing/" },
  ],
  faqTitle: "FAQ",
  faq: [
    { question: "Does the price include VAT?", answer: "No. Amounts are before VAT, per our price list." },
    { question: "Can I combine packages?", answer: "This tool uses one base package. Complex mixes are scoped in consultation." },
  ],
  ctaTitle: "Need an accurate quote?",
  ctaBody: "We quote by pages, content, design, and integrations.",
  ctaButton: "Request a website quote",
  ctaHref: "/website-building/",
};

const ROAS_HE: MarketingToolCopy = {
  title: "מחשבון ROAS",
  seoTitle: "מחשבון ROAS — יחס הכנסה להוצאה | ADWRKS 365",
  seoDescription:
    "חשבו ROAS כמכפיל ובאחוזים: הכנסות מפרסום ÷ הוצאות פרסום. כולל יעד ROAS והכנסה נדרשת — בלי API בתשלום.",
  intro:
    "ROAS (Return On Ad Spend) מראה כמה הכנסה התקבלה על כל שקל ששילמתם על מדיה — זה לא רווח נטו. הזינו הוצאות והכנסות מיוחסות לפרסום וקבלו תוצאה מיידית.",
  audienceTitle: "למי זה מתאים?",
  audienceItems: [
    "מנהלי קמפיינים שמדווחים ביצועים ללקוח או להנהלה",
    "בעלי עסקים שרוצים להבין אם הפרסום מייצר הכנסה גולמית",
    "מי שמתכנן יעד ROAS לפני הגדלת תקציב",
  ],
  howTitle: "שלבי החישוב",
  howStepCards: [
    { title: "הוצאות פרסום", text: "סכום המדיה ששילמתם בתקופה שבחרתם." },
    { title: "הכנסות מיוחסות", text: "הכנסה שאתם מקשרים לפרסום — לא כולל עלות מוצר." },
    { title: "יעד (אופציונלי)", text: "מכפיל ROAS רצוי — מוצגת הכנסה נדרשת ליעד." },
  ],
  limitsTitle: "מגבלות",
  limits: [
    "ROAS אינו רווח נקי ואינו מחליף מעקב המרות מדויק.",
    "הכנסה מיוחסת תלויה במדידה שלכם — הזינו נתונים אמיתיים.",
    "החישוב בדפדפן — הנתונים לא נשלחים לשרת.",
  ],
  formulaTitle: "הנוסחה",
  formulaBody: "ROAS = הכנסות מפרסום ÷ הוצאות פרסום. במכפיל: פי 4. באחוזים: 400%.",
  exampleTitle: "דוגמה",
  exampleBody: "הוצאות 1,000 ₪ והכנסות 4,000 ₪ → ROAS פי 4 (400%). אם היעד הוא פי 5, נדרשות 5,000 ₪ הכנסה.",
  relatedTitle: "כלים משלימים",
  relatedLinks: [
    { label: "מחשבון ROI (רווח נטו)", href: TOOL_ROI_HE_PATH },
    { label: "מחשבון עלות ליד", href: TOOL_CPL_HE_PATH },
    { label: "שירותי Google Ads", href: "/google-ads/" },
  ],
  faqTitle: "שאלות נפוצות",
  faq: [
    {
      question: "מה ההבדל בין ROAS ל-ROI?",
      answer: "ROAS משווה הכנסה גולמית להוצאה בפרסום. ROI מוריד גם עלויות מכירה ומראה רווח נטו.",
    },
    {
      question: "ROAS גבוה תמיד טוב?",
      answer: "לא בהכרח — תלוי בשולי רווח, LTV ויעדי צמיחה. זה כלי תכנון, לא הבטחה.",
    },
  ],
  ctaTitle: "רוצים ניהול קמפיינים מקצועי?",
  ctaBody: "אופטימיזציה, מדידה ו-ROAS בשטח — עם שקיפות מלאה.",
  ctaButton: "ייעוץ לקמפיינים ממומנים",
  ctaHref: "/google-ads/",
};

const ROAS_EN: MarketingToolCopy = {
  ...ROAS_HE,
  title: "ROAS calculator",
  seoTitle: "ROAS calculator — return on ad spend | ADWRKS 365",
  seoDescription:
    "Compute ROAS as a multiplier and percent: ad revenue ÷ ad spend. Optional target and revenue needed — no paid APIs.",
  intro:
    "ROAS shows gross revenue per ₪ of media spend — not net profit. Enter spend and attributed revenue for instant results.",
  audienceTitle: "Who is it for?",
  audienceItems: [
    "Campaign managers reporting performance",
    "Owners checking if ads drive gross revenue",
    "Teams setting ROAS targets before scaling budget",
  ],
  howTitle: "Steps",
  howStepCards: [
    { title: "Ad spend", text: "Media amount paid in your chosen period." },
    { title: "Attributed revenue", text: "Revenue you tie to ads — excluding product cost." },
    { title: "Target (optional)", text: "Desired ROAS multiplier — see revenue needed." },
  ],
  limitsTitle: "Limits",
  limits: [
    "ROAS is not net profit and does not replace conversion tracking.",
    "Attribution depends on your measurement — use real numbers.",
    "Calculated in-browser — inputs are not sent to a server.",
  ],
  formulaTitle: "Formula",
  formulaBody: "ROAS = ad revenue ÷ ad spend. As multiplier: 4×. As percent: 400%.",
  exampleTitle: "Example",
  exampleBody: "Spend ₪1,000 and revenue ₪4,000 → ROAS 4× (400%). Target 5× needs ₪5,000 revenue.",
  relatedTitle: "Related tools",
  relatedLinks: [
    { label: "ROI calculator (net profit)", href: TOOL_ROI_EN_PATH },
    { label: "Cost per lead calculator", href: TOOL_CPL_EN_PATH },
    { label: "Google Ads services", href: "/google-ads/" },
  ],
  faqTitle: "FAQ",
  faq: [
    { question: "ROAS vs ROI?", answer: "ROAS is gross revenue vs ad spend. ROI subtracts sale costs and shows net profit." },
    { question: "Is higher ROAS always better?", answer: "Not always — margins, LTV, and growth goals matter. Planning tool only." },
  ],
  ctaTitle: "Want professional campaign management?",
  ctaBody: "Optimization, tracking, and ROAS in production — with clear reporting.",
  ctaButton: "Paid campaigns consultation",
  ctaHref: "/google-ads/",
};

const CPL_HE: MarketingToolCopy = {
  title: "מחשבון עלות ליד (CPL)",
  seoTitle: "מחשבון עלות ליד CPL | ADWRKS 365",
  seoDescription:
    "חשבו עלות ממוצעת לליד, לקוחות משוערים ועלות רכישה — מתקציב פרסום ומספר לידים. כלי תכנון חינמי.",
  intro:
    "CPL עוזר להבין כמה עולה כל ליד בממוצע ומה עלות רכישת לקוח כשיש שיעור סגירה. אין כאן הבטחת תוצאות — רק חישוב לפי הנתונים שלכם.",
  audienceTitle: "למי זה מתאים?",
  audienceItems: [
    "צוותי לידים ומכירות שמדייעים על איכות הקמפיין",
    "בעלי עסקים ב-B2B או בשירותים עם מחזור מכירה ארוך",
    "מי שמשווה תקופות פרסום שונות",
  ],
  howTitle: "איך זה עובד?",
  howStepCards: [
    { title: "תקציב ולידים", text: "מזינים הוצאה בפרסום ומספר לידים שהתקבלו." },
    { title: "סגירות (אופציונלי)", text: "אחוז סגירה מאפשר להעריך לקוחות ועלות רכישה." },
    { title: "הכנסה (אופציונלי)", text: "שווי לקוח ממוצע מציג הכנסות משוערות." },
  ],
  limitsTitle: "מגבלות",
  limits: [
    "ליד ≠ לקוח משלם — הפרדה חשובה בפרשנות.",
    "אחוז סגירה צריך לבוא מנתוני המכירות שלכם.",
    "לא תחזית מובטחת — אומדן בלבד.",
  ],
  formulaTitle: "הנוסחה",
  formulaBody: "CPL = הוצאות פרסום ÷ מספר לידים. עלות רכישת לקוח ≈ תקציב ÷ (לידים × שיעור סגירה).",
  exampleTitle: "דוגמה",
  exampleBody: "5,000 ₪ ו-100 לידים → CPL 50 ₪. בשיעור סגירה 10% → כ-10 לקוחות ועלות רכישה 500 ₪.",
  relatedTitle: "כלים משלימים",
  relatedLinks: [
    { label: "מחשבון תקציב פרסום", href: TOOL_AD_BUDGET_HE_PATH },
    { label: "מחשבון ROAS", href: TOOL_ROAS_HE_PATH },
    { label: "מחשבון ROI", href: TOOL_ROI_HE_PATH },
  ],
  faqTitle: "שאלות נפוצות",
  faq: [
    { question: "מה נחשב ליד?", answer: "פנייה עם פרטי קשר או בקשה ליצירת קשר — לפי ההגדרה שלכם במדידה." },
    { question: "למה CPL עלה?", answer: "תחרות, מיקוד, דף נחיתה או עונתיות — כלי זה רק מחשב ממוצע, לא מנתח סיבות." },
  ],
  ctaTitle: "רוצים להוריד CPL ולשפר קמפיינים?",
  ctaBody: "אופטימיזציה של מודעות, דפי נחיתה ומדידה.",
  ctaButton: "שיפור ביצועי קמפיינים",
  ctaHref: "/google-ads/",
};

const CPL_EN: MarketingToolCopy = {
  ...CPL_HE,
  title: "Cost per lead (CPL) calculator",
  seoTitle: "CPL calculator — cost per lead | ADWRKS 365",
  seoDescription:
    "Average cost per lead, estimated customers, and CAC from ad budget and lead count. Free planning tool.",
  intro:
    "CPL shows average cost per lead and acquisition cost when you add close rate. Estimates only — from your inputs.",
  audienceTitle: "Who is it for?",
  audienceItems: [
    "Sales and marketing teams reviewing campaign quality",
    "Service businesses with longer sales cycles",
    "Anyone comparing ad periods",
  ],
  howTitle: "How it works",
  howStepCards: [
    { title: "Budget & leads", text: "Enter ad spend and leads received." },
    { title: "Close rate (optional)", text: "Estimate paying customers and CAC." },
    { title: "Revenue (optional)", text: "Average customer value shows estimated revenue." },
  ],
  limitsTitle: "Limits",
  limits: [
    "A lead is not a paying customer — interpret carefully.",
    "Use your real sales close rate.",
    "Not a guaranteed forecast.",
  ],
  formulaTitle: "Formula",
  formulaBody: "CPL = ad spend ÷ leads. CAC ≈ budget ÷ (leads × close rate).",
  exampleTitle: "Example",
  exampleBody: "₪5,000 and 100 leads → CPL ₪50. At 10% close → ~10 customers, CAC ₪500.",
  relatedTitle: "Related tools",
  relatedLinks: [
    { label: "Ad budget calculator", href: TOOL_AD_BUDGET_EN_PATH },
    { label: "ROAS calculator", href: TOOL_ROAS_EN_PATH },
    { label: "ROI calculator", href: TOOL_ROI_EN_PATH },
  ],
  faqTitle: "FAQ",
  faq: [
    { question: "What counts as a lead?", answer: "A contact request with details — per your tracking definition." },
    { question: "Why did CPL rise?", answer: "Competition, targeting, landing page, seasonality — this tool averages, it does not diagnose." },
  ],
  ctaTitle: "Want lower CPL and better campaigns?",
  ctaBody: "Ad, landing page, and conversion optimization.",
  ctaButton: "Improve campaign performance",
  ctaHref: "/google-ads/",
};

const BUDGET_HE: MarketingToolCopy = {
  title: "מחשבון תקציב פרסום",
  seoTitle: "מחשבון תקציב פרסום — מדיה חודשית | ADWRKS 365",
  seoDescription:
    "תכננו תקציב מדיה לפי יעד לידים או יעד לקוחות, CPL משוער ושיעור סגירה. יומי וחודשי — ללא דמי ניהול.",
  intro:
    "שני מצבים: יעד לידים או יעד לקוחות. התקציב המחושב הוא מדיה בלבד; ניתן לערוך תרחישי CPL שמרני, בסיסי ואופטימי.",
  audienceTitle: "למי זה מתאים?",
  audienceItems: [
    "מתכנני תקציב שמגדירים יעד לידים חודשי",
    "עסקים שיודעים כמה לקוחות הם צריכים ומה שיעור הסגירה",
    "מי שמפריד בין תקציב מדיה לדמי ניהול",
  ],
  howTitle: "מצבי חישוב",
  howStepCards: [
    { title: "יעד לידים", text: "לידים רצויים × CPL משוער = תקציב מדיה." },
    { title: "יעד לקוחות", text: "לקוחות ÷ שיעור סגירה = לידים נדרשים; × CPL = תקציב." },
    { title: "תרחישים", text: "ערכי CPL שמרני/אופטימי לצד בסיסי — לעריכה חופשית." },
  ],
  limitsTitle: "מגבלות",
  limits: [
    "תקציב מדיה בלבד — לא כולל דמי ניהול או הפקה.",
    "CPL הוא הנחה שלכם — אין benchmark שוק במחשבון.",
    "חלוקה יומית ל-30 ימים — קירוב לתכנון.",
  ],
  formulaTitle: "הנוסחה",
  formulaBody:
    "מצב לידים: תקציב = לידים × CPL. מצב לקוחות: לידים = לקוחות ÷ (שיעור סגירה/100); תקציב = לידים × CPL.",
  exampleTitle: "דוגמה",
  exampleBody: "50 לידים ב-CPL 80 ₪ → 4,000 ₪ מדיה לחודש (~133 ₪ ליום). בשיעור סגירה 20% → כ-10 לקוחות.",
  relatedTitle: "כלים משלימים",
  relatedLinks: [
    { label: "מחשבון עלות ליד", href: TOOL_CPL_HE_PATH },
    { label: "מחשבון ROI", href: TOOL_ROI_HE_PATH },
    { label: "שיווק דיגיטלי", href: "/digital-marketing/" },
  ],
  faqTitle: "שאלות נפוצות",
  faq: [
    { question: "למה אין דמי ניהול?", answer: "כדי להפריד בין תקציב מדיה לשירות סוכנות — שקיפות בתכנון." },
    { question: "מה זה תרחיש שמרני?", answer: "CPL גבוה יותר בהנחה — תקציב מדיה גבוה יותר לאותו יעד לידים." },
  ],
  ctaTitle: "רוצים אסטרטגיית פרסום מותאמת?",
  ctaBody: "תכנון ערוצים, תקציב ומדידה עם ADWRKS 365.",
  ctaButton: "תכנון אסטרטגיית פרסום",
  ctaHref: "/digital-marketing/",
};

const BUDGET_EN: MarketingToolCopy = {
  ...BUDGET_HE,
  title: "Advertising budget calculator",
  seoTitle: "Ad budget calculator — monthly media | ADWRKS 365",
  seoDescription:
    "Plan media budget by lead or customer targets, estimated CPL, and close rate. Daily and monthly — excludes management fees.",
  intro:
    "Lead target or customer target modes. Budget is media only; edit conservative, base, and optimistic CPL scenarios.",
  audienceTitle: "Who is it for?",
  audienceItems: [
    "Budget owners with monthly lead goals",
    "Businesses with customer targets and close rates",
    "Teams separating media from agency fees",
  ],
  howTitle: "Calculation modes",
  howStepCards: [
    { title: "Lead target", text: "Desired leads × estimated CPL = media budget." },
    { title: "Customer target", text: "Customers ÷ close rate = leads; × CPL = budget." },
    { title: "Scenarios", text: "Conservative/optimistic CPL alongside base — fully editable." },
  ],
  limitsTitle: "Limits",
  limits: [
    "Media budget only — no management or production fees.",
    "CPL is your assumption — no market benchmark in-tool.",
    "Daily = monthly ÷ 30 — planning approximation.",
  ],
  formulaTitle: "Formula",
  formulaBody:
    "Leads mode: budget = leads × CPL. Customers mode: leads = customers ÷ (close%/100); budget = leads × CPL.",
  exampleTitle: "Example",
  exampleBody: "50 leads at CPL ₪80 → ₪4,000 media/month (~₪133/day). At 20% close → ~10 customers.",
  relatedTitle: "Related tools",
  relatedLinks: [
    { label: "CPL calculator", href: TOOL_CPL_EN_PATH },
    { label: "ROI calculator", href: TOOL_ROI_EN_PATH },
    { label: "Digital marketing", href: "/digital-marketing/" },
  ],
  faqTitle: "FAQ",
  faq: [
    { question: "Why no management fee?", answer: "To separate media from agency service when planning." },
    { question: "Conservative scenario?", answer: "Higher assumed CPL → higher media budget for the same lead goal." },
  ],
  ctaTitle: "Want a tailored ad strategy?",
  ctaBody: "Channel mix, budget, and measurement with ADWRKS 365.",
  ctaButton: "Plan your ad strategy",
  ctaHref: "/digital-marketing/",
};

export function getWebsiteCostToolCopy(locale: Locale): MarketingToolCopy {
  return withLocaleLinks(locale === "en" ? WEBSITE_COST_EN : WEBSITE_COST_HE, locale);
}

export function getRoasMarketingToolCopy(locale: Locale): MarketingToolCopy {
  return withLocaleLinks(locale === "en" ? ROAS_EN : ROAS_HE, locale);
}

export function getCplMarketingToolCopy(locale: Locale): MarketingToolCopy {
  return withLocaleLinks(locale === "en" ? CPL_EN : CPL_HE, locale);
}

export function getAdBudgetMarketingToolCopy(locale: Locale): MarketingToolCopy {
  return withLocaleLinks(locale === "en" ? BUDGET_EN : BUDGET_HE, locale);
}