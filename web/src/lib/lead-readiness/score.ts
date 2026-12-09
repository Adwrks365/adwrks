import type { SiteKind } from "@/lib/site-check/site-kind";
import type { ParsedPage } from "@/lib/site-check/types";
import { hasVisitorContactPath } from "@/lib/site-check/contact-signals";

export type LeadSignals = {
  hasTel: boolean;
  hasWhatsapp: boolean;
  hasEmail: boolean;
  hasForm: boolean;
  hasContactPage: boolean;
  hasCta: boolean;
  hasPurchasePath: boolean;
  formHasLabel: boolean;
  brokenContactLinks: number;
  scannedPages: number;
};

const WEIGHTS_SERVICE = {
  tel: 12,
  whatsapp: 12,
  email: 8,
  form: 18,
  contactPage: 15,
  cta: 10,
  purchasePath: 0,
  formA11y: 8,
  base: 17,
} as const;

const WEIGHTS_STORE = {
  tel: 8,
  whatsapp: 10,
  email: 6,
  form: 8,
  contactPage: 8,
  cta: 8,
  purchasePath: 22,
  formA11y: 5,
  base: 15,
} as const;

export function extractLeadSignals(
  pages: ParsedPage[],
  siteKind: SiteKind,
  options: { contactPageFound: boolean; brokenContactLinks: number },
): LeadSignals {
  const merged = pages.reduce(
    (acc, p) => ({
      tel: acc.tel || p.telHrefs.length > 0 || p.contactPhones.length > 0,
      whatsapp: acc.whatsapp || p.hasWhatsapp,
      email: acc.email || /@/.test(p.links.map((l) => l.href).join(" ")) || /mailto:/i.test(JSON.stringify(p)),
      form: acc.form || p.hasForm,
      cta:
        acc.cta ||
        p.links.some((l) =>
          /צור[\s-]*קשר|הצעת[\s-]*מחיר|contact|quote|demo|הרשמה|ייעוץ/i.test(`${l.text} ${l.href}`),
        ),
      purchase: acc.purchase || p.hasPurchaseCta,
    }),
    { tel: false, whatsapp: false, email: false, form: false, cta: false, purchase: false },
  );

  const formHasLabel = pages.some((p) => p.formHasAccessibleLabels);

  return {
    hasTel: merged.tel,
    hasWhatsapp: merged.whatsapp,
    hasEmail: merged.email,
    hasForm: merged.form,
    hasContactPage: options.contactPageFound,
    hasCta: merged.cta || pages.some((p) => hasVisitorContactPath(p)),
    hasPurchasePath: merged.purchase || siteKind === "store",
    formHasLabel,
    brokenContactLinks: options.brokenContactLinks,
    scannedPages: pages.length,
  };
}

export type ScoreBreakdownLine = {
  id: string;
  labelHe: string;
  labelEn: string;
  points: number;
  maxPoints: number;
};

export function readinessScoreBreakdown(
  signals: LeadSignals,
  siteKind: SiteKind,
): { score: number; lines: ScoreBreakdownLine[]; maxReachable: number } {
  const w = siteKind === "store" ? WEIGHTS_STORE : WEIGHTS_SERVICE;
  const lines: ScoreBreakdownLine[] = [
    { id: "base", labelHe: "בסיס", labelEn: "Base", points: w.base, maxPoints: w.base },
  ];
  const add = (id: string, he: string, en: string, earned: boolean, pts: number) => {
    lines.push({ id, labelHe: he, labelEn: en, points: earned ? pts : 0, maxPoints: pts });
  };
  add("tel", "טלפון לחיצה", "Click-to-call", signals.hasTel, w.tel);
  add("whatsapp", "וואטסאפ", "WhatsApp", signals.hasWhatsapp, w.whatsapp);
  add("email", "אימייל", "Email", signals.hasEmail, w.email);
  add("form", "טופס פנייה", "Contact form", signals.hasForm, w.form);
  add("contact", "עמוד יצירת קשר", "Contact page", signals.hasContactPage, w.contactPage);
  add("cta", "כפתורי פעולה", "CTA buttons", signals.hasCta, w.cta);
  if (siteKind === "store") {
    add("purchase", "נתיב רכישה", "Purchase path", signals.hasPurchasePath, w.purchasePath);
  }
  add(
    "form_labels",
    "תוויות בטופס",
    "Form field labels",
    signals.formHasLabel && signals.hasForm,
    w.formA11y,
  );
  let score = lines.reduce((sum, l) => sum + l.points, 0);
  const penalty = Math.min(20, signals.brokenContactLinks * 10);
  if (penalty > 0) {
    lines.push({
      id: "broken_links",
      labelHe: "קישורי פנייה שבורים",
      labelEn: "Broken contact links",
      points: -penalty,
      maxPoints: 0,
    });
    score -= penalty;
  }
  score = Math.max(0, Math.min(100, Math.round(score)));
  const maxReachable = Math.max(
    0,
    Math.min(100, lines.filter((l) => l.maxPoints > 0).reduce((s, l) => s + l.maxPoints, 0)),
  );
  return { score, lines, maxReachable };
}

export function computeReadinessScore(signals: LeadSignals, siteKind: SiteKind): number {
  return readinessScoreBreakdown(signals, siteKind).score;
}

export type ScoreConfidence = "high" | "limited";

/** Flags when a perfect score is based on few pages / shallow automated checks only. */
export function scoreConfidence(
  signals: LeadSignals,
  siteKind: SiteKind,
  score: number,
): ScoreConfidence {
  if (score < 95) return "high";
  const channelCount = [
    signals.hasTel,
    signals.hasWhatsapp,
    signals.hasEmail,
    signals.hasForm,
    signals.hasContactPage,
    signals.hasCta,
  ].filter(Boolean).length;
  if (signals.scannedPages <= 2 && channelCount <= 4) return "limited";
  if (siteKind === "general" && !signals.hasContactPage) return "limited";
  return "high";
}

export const SCORE_FORMULA_HE =
  "ציון אוטומטי 0–100: בסיס + נקודות לטלפון, וואטסאפ, אימייל, טופס, עמוד יצירת קשר, CTA; בחנות — גם נתיב רכישה. הפחתה על קישורי פנייה שבורים. זה לא שיעור המרה.";

export const SCORE_FORMULA_EN =
  "Automated 0–100 score: base + points for phone, WhatsApp, email, forms, contact page, CTAs; stores also get purchase-path credit. Deduction for broken contact links. Not a real conversion rate.";