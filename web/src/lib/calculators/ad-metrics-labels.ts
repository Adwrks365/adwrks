import type { Locale } from "@/i18n/routing";

export type RoasCalculatorLabels = {
  adSpend: string;
  adSpendHint: string;
  revenue: string;
  revenueHint: string;
  targetRoas: string;
  targetRoasHint: string;
  targetOptional: string;
  resultsTitle: string;
  multiplier: string;
  percent: string;
  meaningTitle: string;
  meaningBody: string;
  targetRevenueLabel: string;
  roiLink: string;
  disclaimer: string;
  empty: string;
};

export type CplCalculatorLabels = {
  adSpend: string;
  leads: string;
  closeRate: string;
  closeOptional: string;
  avgRevenue: string;
  avgOptional: string;
  resultsTitle: string;
  cpl: string;
  customers: string;
  cac: string;
  estimatedRevenue: string;
  termsTitle: string;
  termsBody: string;
  disclaimer: string;
  empty: string;
};

export type AdBudgetCalculatorLabels = {
  modeLeads: string;
  modeCustomers: string;
  targetLeads: string;
  targetCustomers: string;
  closeRate: string;
  cpl: string;
  cplConservative: string;
  cplBase: string;
  cplOptimistic: string;
  scenariosTitle: string;
  conservative: string;
  base: string;
  optimistic: string;
  monthly: string;
  daily: string;
  leadsRequired: string;
  customersEst: string;
  assumptionsTitle: string;
  mediaOnlyNote: string;
  disclaimer: string;
  empty: string;
};

const ROAS_HE: RoasCalculatorLabels = {
  adSpend: "הוצאות פרסום (₪)",
  adSpendHint: "סכום שהוצאתם על מדיה בפרסום",
  revenue: "הכנסות מיוחסות לפרסום (₪)",
  revenueHint: "הכנסה שאתם מייחסים לקמפיין — לא רווח נטו",
  targetRoas: "יעד ROAS (מכפיל)",
  targetRoasHint: "לדוגמה: 4 = פי 4 או 400%",
  targetOptional: "אופציונלי",
  resultsTitle: "תוצאות",
  multiplier: "ROAS כמכפיל",
  percent: "ROAS באחוזים",
  meaningTitle: "מה המשמעות?",
  meaningBody:
    "ROAS מודד כמה שקלים הכנסה התקבלו על כל שקל פרסום. זה לא רווח נטו — אין כאן עלות מוצר או שירות. להשוואה לרווח השקעה השתמשו במחשבון ROI.",
  targetRevenueLabel: "הכנסה נדרשת ליעד",
  roiLink: "מחשבון ROI לפרסום",
  disclaimer: "כלי עזר לתכנון בלבד — לא הבטחת תוצאות. אין שליחת הנתונים לשרת.",
  empty: "הזינו הוצאות פרסום חיוביות והכנסות תקינות.",
};

const ROAS_EN: RoasCalculatorLabels = {
  adSpend: "Ad spend (₪)",
  adSpendHint: "Media spend on advertising",
  revenue: "Revenue attributed to ads (₪)",
  revenueHint: "Revenue you attribute to the campaign — not net profit",
  targetRoas: "Target ROAS (multiplier)",
  targetRoasHint: "Example: 4 means 4× or 400%",
  targetOptional: "Optional",
  resultsTitle: "Results",
  multiplier: "ROAS (multiplier)",
  percent: "ROAS (percent)",
  meaningTitle: "What does it mean?",
  meaningBody:
    "ROAS shows revenue per ₪ of ad spend. It is not net profit — product or service costs are not included. For profit vs spend, use the ROI calculator.",
  targetRevenueLabel: "Revenue needed for target",
  roiLink: "Advertising ROI calculator",
  disclaimer: "Planning aid only — not a results guarantee. Inputs stay in your browser.",
  empty: "Enter positive ad spend and valid revenue.",
};

const CPL_HE: CplCalculatorLabels = {
  adSpend: "תקציב פרסום (₪)",
  leads: "מספר לידים שהתקבלו",
  closeRate: "שיעור סגירת עסקאות (%)",
  closeOptional: "אופציונלי",
  avgRevenue: "הכנסה ממוצעת מלקוח (₪)",
  avgOptional: "אופציונלי",
  resultsTitle: "תוצאות",
  cpl: "עלות ממוצעת לליד (CPL)",
  customers: "לקוחות משלמים משוערים",
  cac: "עלות רכישת לקוח משוערת",
  estimatedRevenue: "הכנסות משוערות",
  termsTitle: "מונחים",
  termsBody:
    "ליד = פנייה או פרטי קשר. לקוח משלם = מי שסגר עסקה. CPL = עלות פרסום חלקי לידים. עלות רכישת לקוח = תקציב פרסום חלקי לקוחות שנסגרו.",
  disclaimer: "התוצאות הן אומדן לפי הנתונים שהזנתם — לא תחזית מובטחת.",
  empty: "הזינו תקציב פרסום ומספר לידים כדי לראות עלות לליד ונתונים נלווים.",
};

const CPL_EN: CplCalculatorLabels = {
  adSpend: "Ad budget (₪)",
  leads: "Leads received",
  closeRate: "Close rate (%)",
  closeOptional: "Optional",
  avgRevenue: "Average revenue per customer (₪)",
  avgOptional: "Optional",
  resultsTitle: "Results",
  cpl: "Cost per lead (CPL)",
  customers: "Estimated paying customers",
  cac: "Estimated customer acquisition cost",
  estimatedRevenue: "Estimated revenue",
  termsTitle: "Terms",
  termsBody:
    "Lead = inquiry or contact details. Paying customer = closed deal. CPL = ad spend ÷ leads. CAC = ad spend ÷ closed customers.",
  disclaimer: "Outputs are estimates from your inputs — not guaranteed forecasts.",
  empty: "Enter ad budget and lead count to see cost per lead and related metrics.",
};

const BUDGET_HE: AdBudgetCalculatorLabels = {
  modeLeads: "יעד לידים",
  modeCustomers: "יעד לקוחות",
  targetLeads: "כמות לידים רצויה (חודש)",
  targetCustomers: "כמות לקוחות רצויה (חודש)",
  closeRate: "שיעור סגירה משוער (%)",
  cpl: "עלות משוערת לליד (₪)",
  cplConservative: "CPL — שמרני (גבוה יותר)",
  cplBase: "CPL — בסיסי",
  cplOptimistic: "CPL — אופטימי (נמוך יותר)",
  scenariosTitle: "תרחישים לפי CPL",
  conservative: "שמרני",
  base: "בסיסי",
  optimistic: "אופטימי",
  monthly: "תקציב מדיה חודשי",
  daily: "תקציב מדיה יומי (מחולק ל-30)",
  leadsRequired: "לידים נדרשים",
  customersEst: "לקוחות משוערים",
  assumptionsTitle: "הנחות",
  mediaOnlyNote:
    "התקציב המחושב הוא תקציב מדיה בלבד — ללא דמי ניהול, קריאייטיב או שירותים נוספים.",
  disclaimer: "ערכי CPL הם הנחה שלכם — לא benchmark שוק מומלץ על ידינו.",
  empty: "מלאו את השדות הנדרשים בערכים חיוביים.",
};

const BUDGET_EN: AdBudgetCalculatorLabels = {
  modeLeads: "Lead target",
  modeCustomers: "Customer target",
  targetLeads: "Desired leads (per month)",
  targetCustomers: "Desired customers (per month)",
  closeRate: "Estimated close rate (%)",
  cpl: "Estimated cost per lead (₪)",
  cplConservative: "CPL — conservative (higher)",
  cplBase: "CPL — base",
  cplOptimistic: "CPL — optimistic (lower)",
  scenariosTitle: "Scenarios by CPL",
  conservative: "Conservative",
  base: "Base",
  optimistic: "Optimistic",
  monthly: "Estimated monthly media budget",
  daily: "Estimated daily media (÷ 30)",
  leadsRequired: "Leads required",
  customersEst: "Estimated customers",
  assumptionsTitle: "Assumptions",
  mediaOnlyNote:
    "Budget shown is media spend only — excludes management fees, creative, or other services.",
  disclaimer: "CPL values are your assumptions — not market benchmarks from ADWRKS.",
  empty: "Fill required fields with positive values.",
};

export function getRoasCalculatorLabels(locale: Locale): RoasCalculatorLabels {
  return locale === "en" ? ROAS_EN : ROAS_HE;
}

export function getCplCalculatorLabels(locale: Locale): CplCalculatorLabels {
  return locale === "en" ? CPL_EN : CPL_HE;
}

export function getAdBudgetCalculatorLabels(locale: Locale): AdBudgetCalculatorLabels {
  return locale === "en" ? BUDGET_EN : BUDGET_HE;
}