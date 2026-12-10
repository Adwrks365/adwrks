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
<h2>רוצים לחשב מחיר או לקבל הצעת מחיר?</h2>
<p>ב-Adwrks 365 אפשר להתחיל בשלוש דרכים משלימות — לפי מה שמתאים לכם כרגע:</p>
<ul>
<li><strong>המאמר הזה</strong> — מפרט אילו גורמים משפיעים על עלויות בניית אתר וורדפרס, תחזוקה ואחסון, עם טווחי מחיר להמחשה.</li>
<li><strong><a href="/כמה-עולה-לבנות-אתר-מחירון-מחשבון/">מחירון ומחשבון בניית אתרים</a></strong> — להערכה ראשונית לפי סוג אתר; התוצאה היא כיוון כללי, לא הצעה סופית.</li>
<li><strong><a href="/website-building/">בניית אתרים לעסקים</a></strong> — למי שרוצה ייעוץ, אפיון והצעת מחיר מותאמת לעסק.</li>
</ul>
<p>חנות אינטרנטית או דף נחיתה? אפשר להתחיל במחשבון, ואם צריך פירוט על פלטפורמה והיקף — לפנות לעמוד השירות.</p>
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
<h2>רוצים ליישם את המדריך בעסק?</h2>
<p>המאמר הזה עוזר להבין ערוצים, תקציב ומדידה. כשמגיעים לשלב הבחירה או ההקמה, אפשר לפנות ישירות ל-Adwrks 365:</p>
<p><a href="/">דף הבית של הסוכנות</a> — תמונה כללית על השירותים והליווי. <a href="/שירותי-שיווק-דיגיטלי/">מפת השירותים</a> — Google Ads, SEO, רשתות חברתיות, בניית אתרים ואחסון, כולל מחירוני פתיחה. לשירות ממוקד: <a href="/google-ads/">פרסום בגוגל</a> או <a href="/seo/">קידום אתרים</a>.</p>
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