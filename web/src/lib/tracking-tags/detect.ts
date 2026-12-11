import type {
  DetectionStatus,
  EvidenceKind,
  TrackingEvidence,
  TrackingSystemId,
  TrackingSystemResult,
} from "./types";

type Matcher = {
  id: TrackingSystemId;
  meaningHe: string;
  meaningEn: string;
  tipHe: string;
  tipEn: string;
  detect: RegExp[];
  partial?: RegExp[];
  extractId?: (html: string) => string | null;
};

const SYSTEMS: Matcher[] = [
  {
    id: "ga4",
    meaningHe: "Google Analytics 4 — מדידת תנועה והתנהגות באתר.",
    meaningEn: "Google Analytics 4 — measures site traffic and behavior.",
    tipHe: "ודאו שהמרות מוגדרות ב-GA4 או ב-Google Ads ולא רק צפיות.",
    tipEn: "Ensure conversions are configured in GA4 or Google Ads, not just page views.",
    detect: [
      /googletagmanager\.com\/gtag\/js\?id=G-[A-Z0-9]+/i,
      /gtag\s*\(\s*['"]config['"]\s*,\s*['"]G-[A-Z0-9]+/i,
      /google-analytics\.com\/g\/collect[^"']*tid=G-/i,
      /measurementId['":\s]+G-[A-Z0-9]+/i,
    ],
    partial: [/gtag\s*\(/i, /GoogleAnalyticsObject/i, /NEXT_PUBLIC_GA_MEASUREMENT_ID/i, /["']G-[A-Z0-9]{6,}["']/],
    extractId: (html) => html.match(/G-[A-Z0-9]{6,}/)?.[0] ?? null,
  },
  {
    id: "gtm",
    meaningHe: "Google Tag Manager — מכלל תגים; תגים נוספים עשויים להיטען דרכו.",
    meaningEn: "Google Tag Manager — tag container; other tags may load through it.",
    tipHe: "זיהוי GTM לא מוכיח ש-GA4 או Google Ads פעילים — רק שמכלל קיים.",
    tipEn: "GTM detected does not prove GA4 or Google Ads are active — only that a container exists.",
    detect: [
      /googletagmanager\.com\/gtm\.js\?id=GTM-[A-Z0-9]+/i,
      /googletagmanager\.com\/ns\.html\?id=GTM-[A-Z0-9]+/i,
    ],
    partial: [/dataLayer\s*=/i, /google_tag_manager/i],
    extractId: (html) => html.match(/GTM-[A-Z0-9]+/)?.[0] ?? null,
  },
  {
    id: "google_ads",
    meaningHe: "Google Ads — מדידת המרות וקמפיינים ממומנים.",
    meaningEn: "Google Ads — conversion tracking for paid campaigns.",
    tipHe: "המרות ממומנות דורשות תג + הגדרה בחשבון Google Ads.",
    tipEn: "Paid conversions need both the tag and configuration in Google Ads.",
    detect: [
      /gtag\s*\(\s*['"]config['"]\s*,\s*['"]AW-\d+/i,
      /googleadservices\.com\/pagead\/conversion/i,
      /googletagmanager\.com\/gtag\/js\?id=AW-\d+/i,
      /AW-\d{6,}/,
    ],
    partial: [/google_conversion_id/i, /["']AW-\d{6,}["']/],
    extractId: (html) => html.match(/AW-\d{6,}/)?.[0] ?? null,
  },
  {
    id: "meta_pixel",
    meaningHe: "Meta Pixel — מדידה לפייסבוק ואינסטגרם.",
    meaningEn: "Meta Pixel — measurement for Facebook and Instagram ads.",
    tipHe: "ודאו התאמת אירועים (Lead, Purchase) ב-Events Manager.",
    tipEn: "Match events (Lead, Purchase) in Meta Events Manager.",
    detect: [
      /connect\.facebook\.net\/[a-z_/]*fbevents\.js/i,
      /fbq\s*\(\s*['"]init['"]\s*,\s*['"]?\d+/i,
    ],
    partial: [/fbq\s*\(/i, /facebook\.com\/tr\?/i],
    extractId: (html) => {
      const m = html.match(/fbq\s*\(\s*['"]init['"]\s*,\s*['"]?(\d+)/i);
      return m?.[1] ?? null;
    },
  },
  {
    id: "tiktok_pixel",
    meaningHe: "TikTok Pixel — מדידה לקמפיינים בטיקטוק.",
    meaningEn: "TikTok Pixel — measurement for TikTok ads.",
    tipHe: "בדקו התאמת אירועים ב-TikTok Ads Manager.",
    tipEn: "Verify events in TikTok Ads Manager.",
    detect: [/analytics\.tiktok\.com/i, /ttq\.load\s*\(/i, /TiktokAnalyticsObject/i],
    partial: [/ttq\./i],
    extractId: (html) => html.match(/ttq\.load\s*\(\s*['"]([A-Z0-9]+)/i)?.[1] ?? null,
  },
  {
    id: "clarity",
    meaningHe: "Microsoft Clarity — מפות חום והקלטות סשן.",
    meaningEn: "Microsoft Clarity — heatmaps and session recordings.",
    tipHe: "שימו לב למדיניות פרטיות והסכמות עוגיות.",
    tipEn: "Align with privacy policy and consent requirements.",
    detect: [/clarity\.ms\/tag\//i, /window\.clarity/i],
    extractId: (html) => html.match(/clarity\.ms\/tag\/([a-z0-9]+)/i)?.[1] ?? null,
  },
  {
    id: "microsoft_uet",
    meaningHe: "Microsoft Advertising UET — מדידה לפרסום ב-Bing/Microsoft.",
    meaningEn: "Microsoft Advertising UET — Bing/Microsoft Ads tracking.",
    tipHe: "קשרו את תג UET להמרות בחשבון Microsoft Ads.",
    tipEn: "Link UET tag to conversions in Microsoft Ads.",
    detect: [/bat\.bing\.com\/bat\.js/i, /window\.uetq/i, /uetq\.push/i],
    extractId: (html) => html.match(/ti:\s*['"]?(\d+)/i)?.[1] ?? null,
  },
  {
    id: "linkedin_insight",
    meaningHe: "LinkedIn Insight Tag — מדידה לקמפיינים ב-LinkedIn.",
    meaningEn: "LinkedIn Insight Tag — LinkedIn campaign measurement.",
    tipHe: "הגדירו אירועי המרה ב-Campaign Manager.",
    tipEn: "Configure conversion events in Campaign Manager.",
    detect: [/snap\.licdn\.com\/li\.lms-analytics/i, /_linkedin_partner_id/i],
    partial: [/linkedin\.com\/px/i],
    extractId: (html) => html.match(/partner_id:\s*['"]?(\d+)/i)?.[1] ?? null,
  },
  {
    id: "hotjar",
    meaningHe: "Hotjar — מפות חום, סקרים והקלטות.",
    meaningEn: "Hotjar — heatmaps, surveys, and recordings.",
    tipHe: "הציגו באנר הסכמה אם נדרש לפי תקנון הפרטיות.",
    tipEn: "Show consent if required under your privacy policy.",
    detect: [/static\.hotjar\.com\/c\/hotjar/i, /hjSettings\s*=/i],
    extractId: (html) => html.match(/hjid:\s*(\d+)/i)?.[1] ?? null,
  },
  {
    id: "consent_cmp",
    meaningHe: "מנגנון ניהול הסכמת עוגיות (CMP) — עשוי לעכב תגים עד אישור.",
    meaningEn: "Consent management (CMP) — may block tags until approval.",
    tipHe: "תגים שמוסתרים עד הסכמה עלולים לא להופיע בבדיקה סטטית.",
    tipEn: "Tags blocked until consent may not appear in a static HTML check.",
    detect: [
      /cookiebot\.com/i,
      /onetrust\.com|optanon/i,
      /osano\.com/i,
      /iubenda\.com/i,
      /didomi\.io/i,
      /cookie-consent|cookieconsent/i,
      /CybotCookiebotDialog/i,
    ],
    partial: [/consent|gdpr|ccpa/i],
  },
  {
    id: "insytix",
    meaningHe: "Insytix — סימן טכני בקוד מעקב ציבורי בלבד (ללא גישה למערכות פנימיות).",
    meaningEn: "Insytix — public tracking snippet signature only (no internal system access).",
    tipHe: "זיהוי מבוסס חתימה בקוד בלבד.",
    tipEn: "Detection is based on public code signature only.",
    detect: [/insytix/i, /cdn\.insytix\./i],
    partial: [/data-insytix/i],
  },
];

function firstEvidence(html: string, re: RegExp, kind: EvidenceKind): TrackingEvidence | null {
  const m = re.exec(html);
  if (!m) return null;
  const snippet = m[0].slice(0, 80);
  return { kind, summary: snippet };
}

function classify(html: string, matcher: Matcher): { status: DetectionStatus; evidence: TrackingEvidence[]; publicId: string | null } {
  const evidence: TrackingEvidence[] = [];
  for (const re of matcher.detect) {
    const ev = firstEvidence(html, re, re.source.includes("noscript") ? "noscript" : "script_src");
    if (ev) evidence.push(ev);
  }
  if (matcher.id === "gtm" && /dataLayer/i.test(html)) {
    evidence.push({ kind: "data_layer", summary: "dataLayer" });
  }
  if (matcher.id === "ga4" && /gtag\s*\(/i.test(html)) {
    const ev = firstEvidence(html, /gtag\s*\(/i, "gtag_call");
    if (ev) evidence.push(ev);
  }

  let status: DetectionStatus = "not_found";
  if (evidence.length > 0) status = "detected";
  else if (matcher.partial?.some((re) => re.test(html))) {
    status = "partial";
    const re = matcher.partial.find((r) => r.test(html))!;
    evidence.push({ kind: "inline_script", summary: re.source.slice(0, 60) });
  }

  const publicId =
    matcher.extractId && (status === "detected" || status === "partial")
      ? matcher.extractId(html)
      : null;

  return { status, evidence, publicId };
}

/** GTM alone must not upgrade GA4 / Google Ads from partial to detected. */
function demoteLinkedWhenOnlyGtm(results: TrackingSystemResult[]): TrackingSystemResult[] {
  const gtm = results.find((r) => r.id === "gtm");
  if (!gtm || gtm.status !== "detected") return results;
  return results.map((r) => {
    if ((r.id === "ga4" || r.id === "google_ads") && r.status === "partial") {
      return { ...r, status: "partial" as DetectionStatus };
    }
    return r;
  });
}

const BUNDLE_PARTIAL_TIP_HE =
  "הזיהוי מבוסס על קובץ JavaScript של האתר (לא על תג גלוי ב-HTML הראשוני). תגים שנטענים רק בדפדפן אחרי אינטראקציה או הסכמה עלולים שלא להופיע. לא אומדן שאירועים נשלחים בפועל.";
const BUNDLE_PARTIAL_TIP_EN =
  "Detected inside a site JavaScript file, not visible in initial HTML. Tags that load in the browser only after interaction or consent may still be absent. Does not prove events actually fire.";

function mapResults(html: string): TrackingSystemResult[] {
  return SYSTEMS.map((matcher) => {
    const { status, evidence, publicId } = classify(html, matcher);
    return {
      id: matcher.id,
      status,
      publicId,
      evidence: evidence.slice(0, 4),
      meaningHe: matcher.meaningHe,
      meaningEn: matcher.meaningEn,
      tipHe: matcher.tipHe,
      tipEn: matcher.tipEn,
    };
  });
}

/** Merge optional JS corpus (same-origin bundles) and mark bundle-only hits as partial. */
export function analyzeTrackingTagsHtml(html: string, extraCorpus = ""): TrackingSystemResult[] {
  const initial = mapResults(html);
  if (!extraCorpus.trim()) return demoteLinkedWhenOnlyGtm(initial);

  const merged = mapResults(`${html}\n${extraCorpus}`);
  const adjusted = merged.map((row) => {
    const before = initial.find((r) => r.id === row.id);
    const wasAbsent = !before || before.status === "not_found";
    const nowFound = row.status === "detected" || row.status === "partial";
    if (wasAbsent && nowFound && row.id !== "consent_cmp" && row.id !== "insytix") {
      return {
        ...row,
        status: "partial" as DetectionStatus,
        evidence: [
          { kind: "inline_script" as EvidenceKind, summary: "same-origin JS bundle" },
          ...row.evidence,
        ].slice(0, 4),
        tipHe: BUNDLE_PARTIAL_TIP_HE,
        tipEn: BUNDLE_PARTIAL_TIP_EN,
      };
    }
    return row;
  });
  return demoteLinkedWhenOnlyGtm(adjusted);
}