import type { Locale } from "@/i18n/routing";
import { htmlHasArticleLead, LEAD_ASIDE_RE } from "@/lib/content/article-content-blocks";
import { normalizePath } from "@/lib/content/paths";

export const SEO_WEEKLY_2026_12_28_MARKER = "adwrks-seo-weekly-2026-12-28";

type SprintPatch = {
  locales: Locale[];
  postMarker: string;
  block: Record<Locale, string>;
};

const PATCHES: Record<string, SprintPatch> = {
  "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/": {
    locales: ["he"],
    postMarker: "elementor-21189",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="wb-store-price-intent-he">
<h2>מחיר חנות אינטרנטית או אתר מכירות</h2>
<p>חיפושים כמו «בניית חנות אינטרנטית מחיר», «בניית אתר מכירות מחיר» או «עלות הקמת אתר מכירות» מחפשים <strong>הצעה מותאמת</strong> — לא מספר אחד קבוע. המחשבון במאמר מתאים בעיקר לאתר תדמית או לאומדן ראשוני; חנות עם סליקה, משלוחים וקטלוג מלא דורשת אפיון.</p>
<ul>
<li><a href="/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/">מחירון וורדפרס</a> — גורמי עלות, תחזוקה ותוספים (כולל הבחנה קטלוג מול חנות).</li>
<li><a href="/website-building/#online-store">בניית חנות לעסק</a> — מה בוחנים באפיון, בלי מחיר פתיחה לחנות.</li>
<li><a href="/contact-us/">יצירת קשר</a> — הצעת מחיר לאחר אפיון קצר.</li>
</ul>
</section>`,
      en: "",
    },
  },
  "/מחיר-קידום-אתרים/": {
    locales: ["he"],
    postMarker: "elementor-21161",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="seo-price-service-map-he">
<h2>מדריך מחיר מול שירות קידום</h2>
<p>מאמר זה מסביר <strong>מה משפיע על מחיר</strong> (תחרות, מצב האתר, תוכן, קישורים) — אינו מחירון מחייב. ל«הצעת מחיר קידום אתרים» או «מחירון קידום» במובן של ניהול חודשי:</p>
<ul>
<li><a href="/seo/">שירות קידום אתרים אורגני (SEO)</a> — היקף עבודה, תהליך ומקרי בוחן.</li>
<li><a href="/מחירון-שיווק-דיגיטלי/">מחירון שיווק דיגיטלי</a> — מחירי פתיחה מאושרים לשירותים (כולל SEO), בלי התחייבות מתוך המדריך.</li>
<li><a href="/שירותי-שיווק-דיגיטלי/">מפת שירותי הסוכנות</a> — Google Ads, SEO, אתרים ואחסון במקום אחד.</li>
</ul>
</section>`,
      en: "",
    },
  },
  "/סוכנות-שיווק-דיגיטלי/": {
    locales: ["he"],
    postMarker: "elementor-20403",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="agency-guide-primary-he">
<h2>מחפשים סוכנות — לא רק מידע?</h2>
<p>מאמר זה עוזר להבין מה לצפות מסוכנות שיווק דיגיטלי. לבחירת ספק או הצעת מחיר, העמודים המסחריים הראשיים באתר הם:</p>
<p><a href="/">דף הבית של Adwrks 365</a> (סוכנות שיווק דיגיטלי) · <a href="/שירותי-שיווק-דיגיטלי/">שירותי שיווק דיגיטלי</a> · <a href="/contact-us/">יצירת קשר</a>. אין כאן הבטחת מיקום או המלצה ב-AI.</p>
</section>`,
      en: "",
    },
  },
  "/כמה-עולה-פרסום-בגוגל/": {
    locales: ["he"],
    postMarker: "elementor-21638",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="gads-cost-vs-mgmt-he">
<h2>עלות מדיה מול ניהול קמפיין</h2>
<p>«פרסום בגוגל לעסקים» או «כמה עולה פרסום בגוגל» יכולים להתייחס ל<strong>תקציב המדיה</strong> (מה שמשולם לגוגל על קליקים) או ל<strong>ניהול קמפיין</strong> (אסטרטגיה, מודעות, מדידה). המאמר מתמקד בגורמי תקציב המדיה; לבחירת ספק לניהול:</p>
<p><a href="/google-ads/">פרסום ממומן בגוגל (Google Ads)</a> · <a href="/מחירון-שיווק-דיגיטלי/">מחירון שירותים</a> (ניהול בסיסי החל מ-850 ₪ + מע"מ, ללא תקציב מדיה).</p>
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

/** SEO weekly 2026-12-28 — GSC-driven commercial mapping (no meta/title/canonical changes). */
export function applyArticleSeoWeekly20261228Enrichment(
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

export const SEO_WEEKLY_2026_12_28_PATHS = Object.keys(PATCHES);