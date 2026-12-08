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

  const rawHtmlHint = pages.some((p) => p.hasForm);
  const formHasLabel = rawHtmlHint;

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

export function computeReadinessScore(signals: LeadSignals, siteKind: SiteKind): number {
  const w = siteKind === "store" ? WEIGHTS_STORE : WEIGHTS_SERVICE;
  let score = w.base;
  if (signals.hasTel) score += w.tel;
  if (signals.hasWhatsapp) score += w.whatsapp;
  if (signals.hasEmail) score += w.email;
  if (signals.hasForm) score += w.form;
  if (signals.hasContactPage) score += w.contactPage;
  if (signals.hasCta) score += w.cta;
  if (signals.hasPurchasePath && siteKind === "store") score += w.purchasePath;
  if (signals.formHasLabel && signals.hasForm) score += w.formA11y;
  score -= Math.min(20, signals.brokenContactLinks * 10);
  return Math.max(0, Math.min(100, Math.round(score)));
}

export const SCORE_FORMULA_HE =
  "ציון אוטומטי 0–100: בסיס + נקודות לטלפון, וואטסאפ, אימייל, טופס, עמוד יצירת קשר, CTA; בחנות — גם נתיב רכישה. הפחתה על קישורי פנייה שבורים. זה לא שיעור המרה.";

export const SCORE_FORMULA_EN =
  "Automated 0–100 score: base + points for phone, WhatsApp, email, forms, contact page, CTAs; stores also get purchase-path credit. Deduction for broken contact links. Not a real conversion rate.";