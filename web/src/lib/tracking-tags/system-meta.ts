import type { TrackingSystemId } from "./types";

export type TrackingSystemMeta = {
  nameHe: string;
  nameEn: string;
  glyph: string;
  blurbHe: string;
  blurbEn: string;
};

export const TRACKING_SYSTEM_META: Record<TrackingSystemId, TrackingSystemMeta> = {
  ga4: {
    nameHe: "Google Analytics 4",
    nameEn: "Google Analytics 4",
    glyph: "GA4",
    blurbHe: "מדידת תנועה והתנהגות באתר.",
    blurbEn: "Traffic and on-site behavior measurement.",
  },
  gtm: {
    nameHe: "Google Tag Manager",
    nameEn: "Google Tag Manager",
    glyph: "GTM",
    blurbHe: "מכלל תגים — תגים נוספים עשויים להיטען דרכו.",
    blurbEn: "Tag container; other tags may load through it.",
  },
  google_ads: {
    nameHe: "Google Ads",
    nameEn: "Google Ads",
    glyph: "Ads",
    blurbHe: "מדידת המרות וקמפיינים ממומנים בגוגל.",
    blurbEn: "Google Ads conversion and campaign measurement.",
  },
  meta_pixel: {
    nameHe: "Meta Pixel",
    nameEn: "Meta Pixel",
    glyph: "Meta",
    blurbHe: "מדידה לפרסום בפייסבוק ואינסטגרם.",
    blurbEn: "Facebook and Instagram ads measurement.",
  },
  tiktok_pixel: {
    nameHe: "TikTok Pixel",
    nameEn: "TikTok Pixel",
    glyph: "TT",
    blurbHe: "מדידה לקמפיינים בטיקטוק.",
    blurbEn: "TikTok ads measurement.",
  },
  clarity: {
    nameHe: "Microsoft Clarity",
    nameEn: "Microsoft Clarity",
    glyph: "Cl",
    blurbHe: "מפות חום והקלטות סשן.",
    blurbEn: "Heatmaps and session recordings.",
  },
  microsoft_uet: {
    nameHe: "Microsoft Advertising (UET)",
    nameEn: "Microsoft Advertising (UET)",
    glyph: "UET",
    blurbHe: "מדידה לפרסום ב-Bing / Microsoft.",
    blurbEn: "Bing / Microsoft Ads measurement.",
  },
  linkedin_insight: {
    nameHe: "LinkedIn Insight Tag",
    nameEn: "LinkedIn Insight Tag",
    glyph: "in",
    blurbHe: "מדידה לקמפיינים ב-LinkedIn.",
    blurbEn: "LinkedIn campaign measurement.",
  },
  hotjar: {
    nameHe: "Hotjar",
    nameEn: "Hotjar",
    glyph: "HJ",
    blurbHe: "מפות חום, סקרים והקלטות.",
    blurbEn: "Heatmaps, surveys, and recordings.",
  },
  consent_cmp: {
    nameHe: "ניהול הסכמת עוגיות (CMP)",
    nameEn: "Consent management (CMP)",
    glyph: "CMP",
    blurbHe: "עשוי לעכב תגים עד לאישור המבקר.",
    blurbEn: "May block tags until visitors consent.",
  },
  insytix: {
    nameHe: "Insytix",
    nameEn: "Insytix",
    glyph: "In",
    blurbHe: "סימן טכני בקוד מעקב ציבורי (ללא גישה למערכות פנימיות).",
    blurbEn: "Public tracking snippet signature only.",
  },
};