import { fetchPublicHtml } from "@/lib/site-check/fetch-page";
import { looksLikeContactNav } from "@/lib/site-check/contact-signals";
import { parsePageHtml, resolveHttpUrl } from "@/lib/site-check/parse-page";
import { detectSiteKindFromSignals } from "@/lib/site-check/site-kind";
import { siteOrigin } from "@/lib/site-check/url-canonical";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";
import { WAVE2_SCAN_LIMITS } from "@/lib/public-scan/limits";
import {
  computeReadinessScore,
  extractLeadSignals,
  readinessScoreBreakdown,
  scoreConfidence,
  SCORE_FORMULA_EN,
  SCORE_FORMULA_HE,
} from "./score";
import type { LeadChannelId, LeadFinding, LeadReadinessScanResult } from "./types";

const LIMITATIONS_HE = [
  "אין שליחת טפסים או פניות אמיתיות — רק ניתוח HTML.",
  "מציאת טופס אינה אומרת שהטופס שולח בהצלחה.",
  "חלק מהאלמנטים נטענים ב-JavaScript ועלולים לא להופיע.",
];

const LIMITATIONS_EN = [
  "No real form submits or leads — HTML analysis only.",
  "Finding a form does not mean it successfully sends.",
  "Some UI is JavaScript-loaded and may be missing from static HTML.",
];

function buildFindings(
  signals: ReturnType<typeof extractLeadSignals>,
  siteKind: string,
  locale: "he" | "en",
): { positives: LeadFinding[]; issues: LeadFinding[]; recommendations: LeadFinding[]; unverified: LeadFinding[] } {
  const positives: LeadFinding[] = [];
  const issues: LeadFinding[] = [];

  if (signals.hasTel) {
    positives.push({
      id: "tel",
      tone: "positive",
      titleHe: "טלפון לחיצה",
      titleEn: "Click-to-call",
      detailHe: "נמצא קישור tel או מספר במקטע פנייה.",
      detailEn: "tel link or phone in contact context found.",
    });
  }
  if (signals.hasEmail) {
    positives.push({
      id: "email",
      tone: "positive",
      titleHe: "אימייל ליצירת קשר",
      titleEn: "Contact email",
      detailHe: "נמצאה כתובת אימייל בקוד או בטקסט גלוי (כולל נתונים מובנים ציבוריים).",
      detailEn: "Contact email found in HTML, visible text, or public structured data.",
    });
  }
  if (signals.hasWhatsapp) {
    positives.push({
      id: "wa",
      tone: "positive",
      titleHe: "וואטסאפ",
      titleEn: "WhatsApp",
      detailHe: "קישור או סימן לוואטסאפ בדף.",
      detailEn: "WhatsApp link or pattern on page.",
    });
  }
  if (signals.hasForm) {
    positives.push({
      id: "form",
      tone: "positive",
      titleHe: "טופס בדף",
      titleEn: "Form on page",
      detailHe: "נמצא טופס HTML — לא נבדקה שליחה.",
      detailEn: "HTML form present — submit not tested.",
    });
  }
  if (signals.hasPurchasePath) {
    positives.push({
      id: "buy",
      tone: "positive",
      titleHe: "נתיב רכישה",
      titleEn: "Purchase path",
      detailHe: "סימנים לרכישה / סל (מתאים לחנות).",
      detailEn: "Purchase/cart cues (relevant for stores).",
    });
  }

  if (!signals.hasTel && !signals.hasWhatsapp && !signals.hasForm && siteKind !== "store") {
    issues.push({
      id: "no-path",
      tone: "issue",
      titleHe: "מעט דרכי פנייה",
      titleEn: "Few contact paths",
      detailHe: "לא זוהו טלפון, וואטסאפ או טופס בדפים שנסרקו.",
      detailEn: "No phone, WhatsApp, or form on scanned pages.",
    });
  }
  if (signals.brokenContactLinks > 0) {
    issues.push({
      id: "broken",
      tone: "issue",
      titleHe: "קישור פנייה שבור",
      titleEn: "Broken contact link",
      detailHe: "אחד או יותר מקישורי הפנייה החזירו שגיאה.",
      detailEn: "One or more contact links returned an error.",
    });
  }
  if (signals.hasForm && !signals.formHasLabel) {
    issues.push({
      id: "form-a11y",
      tone: "info",
      titleHe: "נגישות טופס בסיסית",
      titleEn: "Basic form accessibility",
      detailHe: "ייתכן שחסרות תוויות לשדות — מומלץ לבדוק ידנית.",
      detailEn: "Field labels may be missing — manual review suggested.",
    });
  }

  const unverified: LeadFinding[] = [
    {
      id: "form-delivery",
      tone: "info",
      titleHe: "שליחת טופס",
      titleEn: "Form delivery",
      detailHe: "לא נשלחה פנייה אמיתית — לא ניתן לאשר שהטופס מגיע לארגון.",
      detailEn: "No real submit — cannot confirm the form reaches your team.",
    },
    {
      id: "response-time",
      tone: "info",
      titleHe: "זמן תגובה",
      titleEn: "Response time",
      detailHe: "לא נמדד זמן מענה ללידים — רק נוכחות של ערוצים.",
      detailEn: "Lead response time was not measured — only channel presence.",
    },
    {
      id: "mobile-ux",
      tone: "info",
      titleHe: "חוויית מובייל",
      titleEn: "Mobile UX",
      detailHe: "לא בוצעה בדיקת שימושיות בטלפון — מומלץ לבדוק ידנית.",
      detailEn: "Mobile usability was not tested — manual check recommended.",
    },
  ];

  const recommendations: LeadFinding[] = [];
  const pushRec = (item: LeadFinding) => {
    if (recommendations.length < 3) recommendations.push(item);
  };
  if (issues.some((i) => i.id === "no-path")) {
    pushRec({
      id: "rec-path",
      tone: "info",
      titleHe: "הוסיפו ערוץ פנייה ברור",
      titleEn: "Add a clear contact path",
      detailHe: "טלפון, וואטסאפ או טופס בולט מקלים על המבקר להשאיר פרטים.",
      detailEn: "A visible phone, WhatsApp, or form makes it easier for visitors to reach you.",
    });
  }
  if (issues.some((i) => i.id === "broken")) {
    pushRec({
      id: "rec-broken",
      tone: "info",
      titleHe: "תקנו קישורי פנייה",
      titleEn: "Fix contact links",
      detailHe: "קישורים שבורים מונעים פנייה — עדכנו את היעד או הסירו את הקישור.",
      detailEn: "Broken links block inquiries — update the target URL or remove the link.",
    });
  }
  if (issues.some((i) => i.id === "form-a11y")) {
    pushRec({
      id: "rec-form",
      tone: "info",
      titleHe: "שפרו את הטופס",
      titleEn: "Improve the form",
      detailHe: "הוסיפו תוויות לשדות והבהירו מה קורה אחרי השליחה.",
      detailEn: "Add field labels and clarify what happens after submit.",
    });
  }
  if (recommendations.length === 0) {
    pushRec({
      id: "pro-verify",
      tone: "info",
      titleHe: "אימות מקצועי",
      titleEn: "Professional verification",
      detailHe: "האותות בבדיקה טובים — מומלץ לבדוק שליחת טופס ומעקב פניות בסביבת פרודקשן.",
      detailEn: "Signals look good — verify form delivery and lead routing in production.",
    });
  }

  return { positives, issues, recommendations, unverified };
}

export async function runLeadReadinessScan(inputUrl: string): Promise<LeadReadinessScanResult> {
  const normalized = normalizePageSpeedTargetUrl(inputUrl);
  if (!normalized) return { ok: false, reason: "invalid_url" };

  const deadline = Date.now() + WAVE2_SCAN_LIMITS.scanBudgetMs;
  const entryFetch = await fetchPublicHtml(normalized);
  if (!entryFetch.ok) {
    return {
      ok: false,
      reason: entryFetch.reason,
      normalizedUrl: normalized,
      finalUrl: entryFetch.url,
      httpStatus: entryFetch.httpStatus,
    };
  }

  const origin = siteOrigin(entryFetch.url);
  if (!origin) return { ok: false, reason: "invalid_url", normalizedUrl: normalized, finalUrl: entryFetch.url };
  const pages = [parsePageHtml(entryFetch.html, entryFetch.url)];
  const scannedPageUrls = [entryFetch.url];
  let fetches = 1;

  const contactCandidate = pages[0]!.links.find(
    (l) => looksLikeContactNav(`${l.text} ${l.href}`) && resolveHttpUrl(l.href, entryFetch.url),
  );
  let contactPageFound = false;
  let brokenContactLinks = 0;

  const urlsToProbe: string[] = [];
  if (contactCandidate) {
    const resolved = resolveHttpUrl(contactCandidate.href, entryFetch.url);
    if (resolved && resolved.startsWith(origin)) urlsToProbe.push(resolved);
  }

  for (const url of urlsToProbe) {
    if (fetches >= WAVE2_SCAN_LIMITS.maxFetches || pages.length >= WAVE2_SCAN_LIMITS.maxPages) break;
    if (Date.now() > deadline) break;
    const contactRes = await fetchPublicHtml(url);
    fetches += 1;
    if (contactRes.ok) {
      pages.push(parsePageHtml(contactRes.html, contactRes.url));
      scannedPageUrls.push(contactRes.url);
      contactPageFound = true;
    } else if (contactRes.reason === "http" && contactRes.httpStatus && [404, 410].includes(contactRes.httpStatus)) {
      brokenContactLinks += 1;
    }
  }

  if (
    pages.length < WAVE2_SCAN_LIMITS.maxPages &&
    fetches < WAVE2_SCAN_LIMITS.maxFetches &&
    Date.now() <= deadline
  ) {
    const homeUrl = `${origin}/`;
    if (homeUrl !== entryFetch.url.replace(/\/$/, "/") && !pages.some((_, i) => i > 0)) {
      const home = await fetchPublicHtml(homeUrl);
      fetches += 1;
      if (home.ok) {
        pages.push(parsePageHtml(home.html, home.url));
        scannedPageUrls.push(home.url);
      }
    }
  }

  const innerLinks = pages[0]!.links.filter((l) => resolveHttpUrl(l.href, entryFetch.url)?.startsWith(origin))
    .length;
  const siteKind = detectSiteKindFromSignals({
    entryIsHome: entryFetch.url.replace(/\/$/, "") === origin.replace(/\/$/, ""),
    entryParsed: pages[0]!,
    homeParsed: pages[1] ?? pages[0]!,
    innerLinkCount: innerLinks,
  });

  const signals = extractLeadSignals(pages, siteKind, { contactPageFound, brokenContactLinks });

  const breakdown = readinessScoreBreakdown(signals, siteKind);
  const score = breakdown.score;
  const confidence = scoreConfidence(signals, siteKind, score);
  const { positives, issues, recommendations, unverified } = buildFindings(signals, siteKind, "he");

  const channelList: LeadChannelId[] = [];
  if (signals.hasTel) channelList.push("tel");
  if (signals.hasWhatsapp) channelList.push("whatsapp");
  if (signals.hasEmail) channelList.push("email");
  if (signals.hasForm) channelList.push("form");
  if (signals.hasContactPage) channelList.push("contact_page");
  if (signals.hasCta) channelList.push("cta");
  if (signals.hasPurchasePath) channelList.push("purchase_path");

  return {
    ok: true,
    inputUrl,
    normalizedUrl: normalized,
    finalUrl: entryFetch.url,
    siteKind,
    scannedPages: pages.length,
    channels: channelList,
    positives,
    issues,
    recommendations,
    unverifiedChecks: unverified,
    scannedPageUrls,
    readinessScore: score,
    scoreBreakdown: breakdown.lines,
    scoreMaxReachable: breakdown.maxReachable,
    scoreConfidence: confidence,
    scoreFormulaHe: SCORE_FORMULA_HE,
    scoreFormulaEn: SCORE_FORMULA_EN,
    limitationsHe: LIMITATIONS_HE,
    limitationsEn: LIMITATIONS_EN,
  };
}