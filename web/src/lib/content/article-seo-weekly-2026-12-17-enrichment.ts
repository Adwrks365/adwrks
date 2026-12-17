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
<h2>מחפשים מחיר לחנות אינטרנטית או אתר מכירות?</h2>
<p>שאילתות כמו «בניית חנות אינטרנטית מחיר» או «כמה עולה לבנות אתר מכירות» דורשות הבחנה בין <strong>קטלוג מוצרים</strong> (הצגה ופניות) לבין <strong>חנות עם סליקה והזמנות מקוונות</strong> — ההיקף והמחיר שונים.</p>
<ul>
<li><strong>המאמר הזה</strong> — גורמי מחיר לוורדפרס, תחזוקה ואחסון (כולל אתרים מורכבים יותר, לא רק תדמית).</li>
<li><strong><a href="/כמה-עולה-לבנות-אתר-מחירון-מחשבון/">מחירון ומחשבון</a></strong> — אומדן ראשוני; «חנות אונליין» בהצעה נפרדת ולא כלולה בסכום המספרי של התדמית.</li>
<li><strong><a href="/website-building/#online-store">בניית אתרים — חנות אונליין</a></strong> — למי שצריך אפיון חנות, סליקה, מוצרים ותחזוקה בהצעה מותאמת.</li>
</ul>
</section>`,
      en: "",
    },
  },
  "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/": {
    locales: ["he"],
    postMarker: "elementor-21189",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_17_MARKER}" data-adwrks-sprint="wb-calc-store-he">
<h2>חנות אונליין במחשבון</h2>
<p>בחירת «חנות אונליין / מכירות» מסמנת שהפרויקט דורש <strong>הצעת מחיר לפי היקף</strong> — מוצרים, סליקה, משלוחים ואינטגרציות לא נכללים באומדן המספרי של אתר תדמית. לפירוט מקצועי: <a href="/website-building/#online-store">בניית חנות לעסק</a> · למדריך עלויות וורדפרס: <a href="/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/">מחירון וורדפרס</a>.</p>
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

/** SEO weekly 2026-12-17 — e-commerce price-cluster mapping (no meta/title changes). */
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