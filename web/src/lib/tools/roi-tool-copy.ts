import type { Locale } from "@/i18n/routing";
import type { ToolFaqItem, ToolStepCard } from "./pagespeed-tool-copy";

export type RoiToolCopy = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  audienceTitle: string;
  audienceItems: string[];
  howTitle: string;
  howSteps: string[];
  howStepCards: ToolStepCard[];
  limitsTitle: string;
  limits: string[];
  resultsTitle: string;
  resultsBody: string;
  articleLinkLabel: string;
  articleHref: string;
  roasNote: string;
  faqTitle: string;
  faq: ToolFaqItem[];
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  ctaHref: string;
};

const HE: RoiToolCopy = {
  title: "מחשבון ROI לפרסום דיגיטלי",
  seoTitle: "מחשבון ROI לקמפיינים — תכנון תקציב | ADWRKS 365",
  seoDescription:
    "חשבו החזר השקעה לפי תקציב פרסום, CPL, המרה ושווי עסקה. כלי תכנון — לא תחזית או הבטחת תוצאה.",
  intro:
    "המחשבון מסייע להבין כמה לידים ורווח נטו צפויים מתקציב נתון. הנתונים מבוססים על הקלט שלכם ובenchmarkים מהמדריך המקצועי.",
  audienceTitle: "למי זה מתאים?",
  audienceItems: [
    "בעלי עסקים שמתכננים תקציב Google Ads או Meta",
    "צוותי שיווק שרוצים להשוות CPL והמרות לפני קמפיין",
    "סוכנויות שמציגות תרחיש ROI ללקוח בתחילת התהליך",
  ],
  howTitle: "איך מחשבים ROI?",
  howSteps: [
    "בוחרים ערוץ (Google או Meta) וסוג עסק.",
    "מזינים תקציב פרסום, עלות ליד (CPL), אחוז המרה ושווי עסקה.",
    "רואים לידים, הכנסה משוערת, רווח, ROI ו-ROAS.",
  ],
  howStepCards: [
    { title: "ערוץ וסוג עסק", text: "בוחרים Google או Meta ותחום פעילות — נטענים benchmark ל-CPL." },
    { title: "נתוני הקמפיין", text: "תקציב, עלות ליד, אחוז המרה ושווי עסקה — אפשר לערוך ידנית." },
    { title: "תוצאות מיידיות", text: "לידים משוערים, רווח נטו, ROI ו-ROAS לפי הנתונים שהזנתם." },
  ],
  limitsTitle: "מגבלות",
  limits: [
    "כלי תכנון בלבד — לא מחליף ניטור קמפיין אמיתי.",
    "CPL ממוצע מהמאמר; מומלץ להתאים לנתונים שלכם.",
    "אין קריאות API בתשלום ואין שליחת נתונים לצד שלישי.",
  ],
  resultsTitle: "ROI לעומת ROAS",
  resultsBody:
    "ROI מודד רווח נטו ביחס להשקעה (אחרי עלות המכירה). ROAS מודד הכנסה גולמית לעומת הוצאה לפרסום. לקמפיינים ממומנים נהוג לעקוב גם אחרי ROAS וגם אחרי CPL.",
  articleLinkLabel: "מאמר מקור: מחשבון ROI מעודכן 2026",
  articleHref: "/מחשבון-roi-מעודכן-2026/",
  roasNote: "למדידת הכנסה גולמית בלבד — נסו גם את מחשבון ROAS, עלות ליד ותקציב פרסום במרכז הכלים.",
  faqTitle: "שאלות נפוצות",
  faq: [
    {
      question: "האם המחשבון מבטיח ROI?",
      answer: "לא. זה כלי עזר לתכנון בלבד.",
    },
    {
      question: "מה ההבדל בין ROI ל-ROAS?",
      answer: "ROI כולל רווח נטו (הכנסה פחות עלות המכירה והפרסום). ROAS הוא יחס הכנסה להוצאה בפרסום.",
    },
  ],
  ctaTitle: "רוצים לנהל קמפיינים מקצועית?",
  ctaBody: "ADWRKS 365 מלווה ב-Google Ads, Meta ומדידת המרות.",
  ctaButton: "שירותי Google Ads",
  ctaHref: "/google-ads/",
};

const EN: RoiToolCopy = {
  title: "Digital advertising ROI calculator",
  seoTitle: "ROI calculator for ad campaigns | ADWRKS 365",
  seoDescription:
    "Estimate return on ad spend from budget, CPL, conversion rate, and order value. Planning tool — not a forecast or guarantee.",
  intro:
    "See how many leads and how much net profit you might get from a given budget. Benchmarks come from our guide; adjust inputs to your reality.",
  audienceTitle: "Who is it for?",
  audienceItems: [
    "Owners planning Google Ads or Meta budgets",
    "Marketing teams comparing CPL and conversion before launch",
    "Agencies presenting ROI scenarios early in the pitch",
  ],
  howTitle: "How ROI is calculated",
  howSteps: [
    "Pick channel (Google or Meta) and business type.",
    "Enter ad budget, cost per lead (CPL), conversion rate, and order value.",
    "Review leads, revenue, profit, ROI, and ROAS.",
  ],
  howStepCards: [
    { title: "Channel & business type", text: "Pick Google or Meta and your vertical — CPL benchmarks load automatically." },
    { title: "Campaign inputs", text: "Budget, cost per lead, conversion rate, and order value — all editable." },
    { title: "Instant outputs", text: "Estimated leads, net profit, ROI, and ROAS from your numbers." },
  ],
  limitsTitle: "Limits",
  limits: [
    "Planning only — not a substitute for live campaign reporting.",
    "Default CPL from our article; use your own numbers when you have them.",
    "No paid APIs and no third-party data upload.",
  ],
  resultsTitle: "ROI vs ROAS",
  resultsBody:
    "ROI is net profit vs spend (after sale costs). ROAS is gross revenue vs ad spend. Paid teams usually track both ROAS and CPL.",
  articleLinkLabel: "Source article: ROI calculator 2026",
  articleHref: "/en/roi-calculator-2026/",
  roasNote: "For gross revenue vs spend, see the ROAS, CPL, and ad budget calculators in the tools hub.",
  faqTitle: "FAQ",
  faq: [
    {
      question: "Does this guarantee ROI?",
      answer: "No. It is a planning aid only.",
    },
    {
      question: "ROI vs ROAS?",
      answer: "ROI includes net profit; ROAS is revenue divided by ad spend.",
    },
  ],
  ctaTitle: "Want professional campaign management?",
  ctaBody: "ADWRKS 365 runs Google Ads, Meta, and conversion tracking.",
  ctaButton: "Google Ads services",
  ctaHref: "/en/google-ads/",
};

export function getRoiToolCopy(locale: Locale): RoiToolCopy {
  const base = locale === "en" ? EN : HE;
  return {
    ...base,
    ctaHref: locale === "en" ? "/en/google-ads/" : base.ctaHref,
  };
}