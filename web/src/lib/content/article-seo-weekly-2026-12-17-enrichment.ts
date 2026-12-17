import type { Locale } from "@/i18n/routing";
import { htmlHasArticleLead, LEAD_ASIDE_RE } from "@/lib/content/article-content-blocks";
import { normalizePath } from "@/lib/content/paths";

export const SEO_WEEKLY_2026_12_17_MARKER = "adwrks-seo-weekly-2026-12-17";

type SprintPatch = {
  locales: Locale[];
  postMarker: string;
  block: Record<Locale, string>;
};

const PATCHES: Record<string, SprintPatch> = {
  "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/": {
    locales: ["he"],
    postMarker: "elementor-19792",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_17_MARKER}" data-adwrks-sprint="wb-store-map-he">
<h2>קטלוג מוצרים או חנות עם רכישה מקוונת?</h2>
<p><strong>קטלוג</strong> מציג מוצרים ומוביל להשארת פרטים או פנייה. <strong>חנות מלאה</strong> כוללת עגלת קניות, תשלום מקוון וניהול הזמנות — ולכן היקף העבודה והמחיר שונים מתדמית או מקטלוג בלבד.</p>
<p>המחשבון במחירון נותן אומדן ראשוני לפי סוג אתר; הוא <strong>לא</strong> מחליף הצעת מחיר לחנות. לאחר אפיון קצר אפשר לקבל הצעה מותאמת דרך <a href="/website-building/#online-store">בניית חנות אינטרנטית לעסקים</a> או <a href="/contact-us/">יצירת קשר</a>.</p>
</section>`,
      en: "",
    },
  },
};

function injectSprintBlock(html: string, block: string): string {
  const sprintId = block.match(/data-adwrks-sprint="([^"]+)"/)?.[1];
  if (sprintId && html.includes(`data-adwrks-sprint="${sprintId}"`)) return html;

  const wrap = '<div class="elementor-widget-wrap elementor-element-populated">';
  const at = html.indexOf(wrap);
  if (at === -1) return html;
  const insertAt = at + wrap.length;
  return `${html.slice(0, insertAt)}${block}${html.slice(insertAt)}`;
}

/** SEO weekly 2026-12-17 — store/catalog clarity on price articles (no meta/title changes). */
export function applyArticleSeoWeekly20261217Enrichment(
  html: string,
  pagePath: string,
  locale: Locale,
): string {
  const key = normalizePath(pagePath);
  const patch = PATCHES[key];
  if (!patch || !patch.locales.includes(locale)) return html;
  if (!html.includes(patch.postMarker)) return html;
  const block = patch.block[locale];
  if (!block) return html;

  if (htmlHasArticleLead(html)) {
    const leadMatch = html.match(LEAD_ASIDE_RE);
    if (leadMatch) {
      return html.replace(leadMatch[0], `${leadMatch[0]}${block}`);
    }
  }
  return injectSprintBlock(html, block);
}

export const SEO_WEEKLY_2026_12_17_PATHS = Object.keys(PATCHES);