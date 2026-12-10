import type { Locale } from "@/i18n/routing";
import { htmlHasArticleLead, LEAD_ASIDE_RE } from "@/lib/content/article-content-blocks";
import { normalizePath } from "@/lib/content/paths";

export const SEO_WEEKLY_2026_12_10_MARKER = "adwrks-seo-weekly-2026-12-10";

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
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_10_MARKER}" data-adwrks-sprint="wb-price-map-he">
<h2>איזה עמוד מתאים לכוונת «מחיר בניית אתר»?</h2>
<p>ביטויים כמו «בניית אתרים מחיר», «כמה עולה לבנות אתר» או «מחירון בניית אתרים» מובילים לעמודים שונים — כל אחד עם תפקיד שונה. כך אנחנו מפרידים בין מידע, הערכה עצמית ושירות מסחרי (בלי לשנות מחירים במאמר):</p>
<ul>
<li><strong>מחירון מעמיק לוורדפרס (המאמר הזה)</strong> — טווחים, רכיבי עלות ותחזוקה לעסקים ששוקלים אתר מבוסס וורדפרס.</li>
<li><strong><a href="/כמה-עולה-לבנות-אתר-מחירון-מחשבון/">מחירון + מחשבון בניית אתרים</a></strong> — הערכה מהירה לפי סוג אתר; לא מחליפה הצעת מחיר מפורטת.</li>
<li><strong><a href="/website-building/">בניית אתרים לעסקים</a></strong> — שירות מקצועי, תהליך עבודה והצעת מחיר לפי אפיון.</li>
</ul>
<p>אם חיפשתם דווקא <strong>חנות אינטרנטית</strong> או <strong>דף נחיתה</strong>, המחשבון יתאים להערכה ראשונית; לפרטי פלטפורמה והיקף — עמוד השירות.</p>
</section>`,
      en: "",
    },
  },
  "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/": {
    locales: ["he"],
    postMarker: "elementor-21189",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_10_MARKER}" data-adwrks-sprint="wb-calc-map-he">
<h2>מחשבון מול מחירון וורדפרס</h2>
<p>המחשבון נותן <strong>הערכה ראשונית</strong> לפי סוג אתר ודרישות. לעלויות ספציפיות של אתר <strong>וורדפרס</strong> (תוספים, תחזוקה, אחסון) ראו את <a href="/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/">מחירון בניית אתר וורדפרס 2026</a>. לשירות בנייה מקצועי: <a href="/website-building/">בניית אתרים</a>.</p>
</section>`,
      en: "",
    },
  },
  "/שיווק-דיגיטלי-לעסקים/": {
    locales: ["he"],
    postMarker: "שיווק דיגיטלי לעסקים",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_10_MARKER}" data-adwrks-sprint="dm-guide-map-he">
<h2>מחפשים סוכנות או שירות — לא רק מדריך?</h2>
<p>מאמר זה הוא <strong>מדריך מידע</strong> לשיווק דיגיטלי לעסקים. אם הכוונה היא לבחור ספק או להתחיל פרויקט:</p>
<ul>
<li><strong><a href="/">סוכנות שיווק דיגיטלי</a></strong> — מיתוג, מעטפת 360° וייעוץ ראשוני.</li>
<li><strong><a href="/שירותי-שיווק-דיגיטלי/">שירותי שיווק דיגיטלי</a></strong> — מפת שירותים (Google Ads, SEO, סושיאל, אתרים, אחסון) ומחירוני פתיחה.</li>
<li><strong>עמודי שירות</strong> — למשל <a href="/google-ads/">פרסום בגוגל לעסקים</a> או <a href="/seo/">חברת קידום אתרים</a>.</li>
</ul>
</section>`,
      en: "",
    },
  },
};

function injectSprintBlock(html: string, block: string): string {
  const sprintId = block.match(/data-adwrks-sprint="([^"]+)"/)?.[1];
  if (sprintId && html.includes(`data-adwrks-sprint="${sprintId}"`)) return html;

  if (htmlHasArticleLead(html)) {
    const leadMatch = html.match(LEAD_ASIDE_RE);
    if (leadMatch) {
      return html.replace(leadMatch[0], `${leadMatch[0]}${block}`);
    }
  }

  const wrap = '<div class="elementor-widget-wrap elementor-element-populated">';
  const at = html.indexOf(wrap);
  if (at === -1) return html;
  const insertAt = at + wrap.length;
  return `${html.slice(0, insertAt)}${block}${html.slice(insertAt)}`;
}

/** SEO weekly 2026-12-10 — query→URL mapping content (no meta/title changes). */
export function applyArticleSeoWeekly20261210Enrichment(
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
  return injectSprintBlock(html, block);
}

export const SEO_WEEKLY_2026_12_10_PATHS = Object.keys(PATCHES);