import type { Locale } from "@/i18n/routing";
import { normalizePath } from "@/lib/content/paths";
import { ARTICLE_FAQ_MARKER } from "@/lib/content/article-content-blocks";

export const SEO_WEEKLY_2026_12_28_LINK_MARKER = "adwrks-seo-weekly-2026-12-28-link";

const STORE_2027 = "/כמה-עולה-להקים-חנות-אינטרנטית-ב-2027/";
const SEO_AI_2027 = "/קידום-אורגני-ובמנועי-חיפוש-ai-2027/";
const BUDGET_GADS = "/תקציב-פרסום-בגוגל-לעסקים/";

type LinkPatch = {
  locales: Locale[];
  postMarker: string;
  skipIfHrefPresent: string;
  paragraph: Record<Locale, string>;
};

const PATCHES: Record<string, LinkPatch> = {
  "/קידום-אתרים-בגוגל/": {
    locales: ["he"],
    postMarker: "elementor-19428",
    skipIfHrefPresent: SEO_AI_2027,
    paragraph: {
      he: `<p class="adwrks-seo-weekly-link" data-adwrks-content="${SEO_WEEKLY_2026_12_28_LINK_MARKER}" data-adwrks-link="seo-ai-2027">עדכון ל-2027: <a href="${SEO_AI_2027}">קידום אורגני בגוגל ובמנועי חיפוש מבוססי AI</a> — איך לשלב Search Console (כולל Generative AI) עם שירות <a href="/seo/">SEO מקצועי</a>, בלי הבטחות דירוג.</p>`,
      en: "",
    },
  },
  "/פלטפורמה-בניית-אתר/": {
    locales: ["he"],
    postMarker: "elementor-21776",
    skipIfHrefPresent: STORE_2027,
    paragraph: {
      he: `<p class="adwrks-seo-weekly-link" data-adwrks-content="${SEO_WEEKLY_2026_12_28_LINK_MARKER}" data-adwrks-link="store-2027">בוחנים חנות מקוונת? קודם להבין עלויות: <a href="${STORE_2027}">כמה עולה להקים חנות אינטרנטית ב-2027</a> ו<a href="/website-building/#online-store">שירות בניית חנות</a>.</p>`,
      en: "",
    },
  },
  "/פרסום-בגוגל-אדס-10-שלבים-פשוטים/": {
    locales: ["he"],
    postMarker: "elementor-20230",
    skipIfHrefPresent: BUDGET_GADS,
    paragraph: {
      he: `<p class="adwrks-seo-weekly-link" data-adwrks-content="${SEO_WEEKLY_2026_12_28_LINK_MARKER}" data-adwrks-link="gads-budget">לפני שלב 1 — הגדירו יעד ותקציב: <a href="${BUDGET_GADS}">תקציב פרסום בגוגל לעסקים</a>, <a href="/כלי-בדיקה/מחשבון-תקציב-פרסום/">מחשבון תקציב</a> ו<a href="/google-ads/">ניהול קמפיין</a>.</p>`,
      en: "",
    },
  },
  "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/": {
    locales: ["he"],
    postMarker: "elementor-19792",
    skipIfHrefPresent: STORE_2027,
    paragraph: {
      he: `<p class="adwrks-seo-weekly-link" data-adwrks-content="${SEO_WEEKLY_2026_12_28_LINK_MARKER}" data-adwrks-link="wp-store-2027">חיפושי «בניית אתר מכירות מחיר» או «בניית חנות אינטרנטית מחיר» — ראו גם <a href="${STORE_2027}">מדריך עלות הקמת חנות 2027</a> (השערת מיפוי לפי כוונה; לא Query×Page גולמי).</p>`,
      en: "",
    },
  },
};

function injectBeforeFaq(html: string, block: string): string {
  const idx = html.indexOf(ARTICLE_FAQ_MARKER);
  if (idx !== -1) return `${html.slice(0, idx)}${block}${html.slice(idx)}`;
  const wrap = '<div class="elementor-widget-wrap elementor-element-populated">';
  const at = html.lastIndexOf(wrap);
  if (at === -1) return html;
  return `${html.slice(0, at)}${block}${html.slice(at)}`;
}

export function applyArticleSeoWeekly20261228Linking(
  html: string,
  pagePath: string,
  locale: Locale,
): string {
  const key = normalizePath(pagePath);
  const patch = PATCHES[key];
  if (!patch || !patch.locales.includes(locale)) return html;
  if (!html.includes(patch.postMarker)) return html;
  if (html.includes(patch.skipIfHrefPresent)) return html;
  const block = patch.paragraph[locale];
  if (!block) return html;
  return injectBeforeFaq(html, block);
}

export const SEO_WEEKLY_2026_12_28_LINK_PATHS = Object.keys(PATCHES);