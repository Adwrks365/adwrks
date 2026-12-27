import type { Locale } from "@/i18n/routing";
import { ARTICLE_FAQ_MARKER, htmlHasArticleLead, LEAD_ASIDE_RE } from "@/lib/content/article-content-blocks";
import { normalizePath } from "@/lib/content/paths";
import { SEO_WEEKLY_2026_12_28_MARKER } from "@/lib/content/article-seo-weekly-2026-12-28-enrichment";

const STORE_2027 = "/כמה-עולה-להקים-חנות-אינטרנטית-ב-2027/";
const SEO_AI_2027 = "/קידום-אורגני-ובמנועי-חיפוש-ai-2027/";
const BUDGET_GADS = "/תקציב-פרסום-בגוגל-לעסקים/";

type DeepPatch = {
  locales: Locale[];
  postMarker: string;
  sprintId: string;
  block: Record<Locale, string>;
};

const PATCHES: Record<string, DeepPatch> = {
  "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/": {
    locales: ["he"],
    postMarker: "elementor-21189",
    sprintId: "wb-commercial-deep-he",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="wb-commercial-deep-he">
<h2>מיפוי חיפושים נפוצים — לאן להמשיך?</h2>
<p>בלי ייצוא Query×Page, זה מיפוי מקצועי לפי כוונה (השערה). אם הגעתם מחיפוש מחיר, השתמשו בטבלה ואז במחשבון או ביצירת קשר.</p>
<table>
<thead><tr><th>כוונת חיפוש (דוגמה)</th><th>מה מתאים כאן</th><th>המשך מומלץ</th></tr></thead>
<tbody>
<tr><td>כמה עולה לבנות אתר / מחיר בניית אתרים</td><td>מחשבון + מאמר זה</td><td><a href="/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/">מחירון וורדפרס</a></td></tr>
<tr><td>בניית אתר מכירות מחיר / עלות הקמת אתר מכירות</td><td>לא אומדן אוטומטי לחנות</td><td><a href="${STORE_2027}">מדריך הקמת חנות 2027</a> · <a href="/website-building/#online-store">אפיון חנות</a></td></tr>
<tr><td>בניית חנות אינטרנטית מחיר</td><td>הצעת מחיר לאחר אפיון</td><td>כמו למעלה + <a href="/contact-us/">יצירת קשר</a></td></tr>
</tbody>
</table>
<h3>שאלות לשאול לפני הצעת מחיר לחנות</h3>
<ul>
<li>כמה מוצרים ווריאציות? יש ייבוא מקובץ או מערכת קיימת?</li>
<li>קטלוג בלבד או תשלום מקוון ומשלוחים?</li>
<li>מי מספק תוכן וצילום מוצרים?</li>
<li>מה נדרש באינטגרציות (חשבוניות, CRM, סליקה)?</li>
</ul>
<p>אחרי שיש תשובות — <a href="/website-building/">בניית אתרים לעסקים</a> ו<a href="/hosting-plans/">אחסון ותחזוקה</a> כמעטפת לאחר ההשקה.</p>
</section>`,
      en: "",
    },
  },
  "/מחיר-קידום-אתרים/": {
    locales: ["he"],
    postMarker: "elementor-21161",
    sprintId: "seo-price-deep-he",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="seo-price-deep-he">
<h2>מחיר קידום אתרים — תשובה ישירה</h2>
<p><strong>אין מחיר אחיד.</strong> מחירון SEO מאושר באתר מציין החל מ-2,000 ₪ + מע\"מ לחודש לשירות קידום אורגני; המאמר הזה מסביר גורמים (תחרות, מצב אתר, תוכן, קישורים, שפות) — לא חוזה.</p>
<h3>מתי לקרוא למאמר ומתי לעמוד השירות?</h3>
<ul>
<li>«מחיר קידום אתרים» / «מחירון קידום» — כאן + <a href="/מחירון-שיווק-דיגיטלי/">מחירון שיווק דיגיטלי</a>.</li>
<li>«הצעת מחיר קידום» / «סוכנות SEO» — <a href="/seo/">שירות SEO</a> + <a href="/בדיקת-אתר/">בדיקת נראות</a> לפני החלטה.</li>
<li>SEO + AI ב-2027 — <a href="${SEO_AI_2027}">מדריך קידום אורגני וחיפוש AI</a>.</li>
</ul>
</section>`,
      en: "",
    },
  },
  "/סוכנות-שיווק-דיגיטלי/": {
    locales: ["he"],
    postMarker: "elementor-20403",
    sprintId: "agency-commercial-deep-he",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="agency-commercial-deep-he">
<h2>סוכנות שיווק דיגיטלי — איפה בוחרים ספק?</h2>
<p>חיפוש «סוכנות שיווק דיגיטלי» משלב מידע (מאמר כזה) ובחירת ספק. ב-Adwrks 365 הנקודות המסחריות הראשיות הן:</p>
<ul>
<li><a href="/">דף הבית</a> — סוכנות שיווק דיגיטלי (מיקוד סוכנות, לא רק בניית אתרים).</li>
<li><a href="/שירותי-שיווק-דיגיטלי/">מפת שירותים</a> — Google Ads, SEO, סושיאל, אתרים, אחסון.</li>
<li><a href="/שיווק-דיגיטלי-לעסקים/">מדריך שיווק דיגיטלי לעסקים</a> — הקשר לפני יצירת קשר.</li>
</ul>
<p>מאמר זה לא מחליף הצעת מחיר; אין הבטחת מיקום בגוגל או המלצה במנועי AI.</p>
</section>`,
      en: "",
    },
  },
  "/כמה-עולה-פרסום-בגוגל/": {
    locales: ["he"],
    postMarker: "elementor-21638",
    sprintId: "gads-commercial-deep-he",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="gads-commercial-deep-he">
<h2>פרסום בגוגל לעסקים ו-Google Ads לעסקים</h2>
<p>שתי הניסוחים מובילים לרוב ל<strong>בחירת ספק לניהול קמפיין</strong> ולהפרדה בין תקציב מדיה לדמי ניהול. המאמר הזה מתמקד בעלות הקליק והגורמים לתקציב; להעמקה:</p>
<ul>
<li><a href="${BUDGET_GADS}">כמה תקציב לפרסום בגוגל לעסקים</a> — תכנון יעד ותקציב יומי.</li>
<li><a href="/google-ads/">עמוד שירות Google Ads</a> — היקף ניהול, מדידה, סוגי קמפיינים.</li>
<li><a href="/כלי-בדיקה/מחשבון-תקציב-פרסום/">מחשבון תקציב פרסום</a> — כלי תכנון, לא תחזית.</li>
</ul>
<p>ניהול בסיסי מאושר מ-850 ₪ + מע\"מ לחודש (ללא תקציב מדיה, ללא Shopping במסלול פתיחה) — ראו <a href="/מחירון-שיווק-דיגיטלי/">מחירון</a>.</p>
</section>`,
      en: "",
    },
  },
  "/שיווק-דיגיטלי-לעסקים/": {
    locales: ["he"],
    postMarker: "שיווק דיגיטלי לעסקים",
    sprintId: "dm-agency-path-he",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="dm-agency-path-he">
<h2>מחפשים סוכנות שיווק דיגיטלי?</h2>
<p>מדריך זה עוזר לארגן ערוצים ותקציב. לבחירת ספק מסחרי: <a href="/">Adwrks 365 — סוכנות שיווק דיגיטלי</a>, <a href="/שירותי-שיווק-דיגיטלי/">שירותי שיווק דיגיטלי</a>, <a href="/contact-us/">ייעוץ ללא התחייבות</a>. Google Partner מאז 2018 — עובדה שירות, לא הבטחת תוצאה.</p>
</section>`,
      en: "",
    },
  },
  "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/": {
    locales: ["he"],
    postMarker: "elementor-19792",
    sprintId: "wp-store-commercial-he",
    block: {
      he: `<section class="adwrks-seo-weekly-2026-12" data-adwrks-content="${SEO_WEEKLY_2026_12_28_MARKER}" data-adwrks-sprint="wp-store-commercial-he">
<h2>מחיר אתר מכירות או חנות וורדפרס</h2>
<p>מחירוני וורדפרס במאמר מתייחסים לרוב ל<strong>אתר תדמית</strong> ולגורמי תחזוקה. לחנות עם WooCommerce, סליקה ומשלוחים — היקף שונה; ראו <a href="${STORE_2027}">מדריך עלות הקמת חנות 2027</a>, <a href="/כמה-עולה-לבנות-אתר-מחירון-מחשבון/">מחשבון</a> (אומדן בלבד לחנות) ו<a href="/website-building/#online-store">שירות חנות</a>.</p>
</section>`,
      en: "",
    },
  },
};

function injectBlock(html: string, block: string, sprintId: string): string {
  if (html.includes(`data-adwrks-sprint="${sprintId}"`)) return html;
  const faqIdx = html.indexOf(ARTICLE_FAQ_MARKER);
  if (faqIdx !== -1) return `${html.slice(0, faqIdx)}${block}${html.slice(faqIdx)}`;
  if (htmlHasArticleLead(html)) {
    const leadMatch = html.match(LEAD_ASIDE_RE);
    if (leadMatch) return html.replace(leadMatch[0], `${leadMatch[0]}${block}`);
  }
  const wrap = '<div class="elementor-widget-wrap elementor-element-populated">';
  const at = html.indexOf(wrap);
  if (at === -1) return html;
  return `${html.slice(0, at + wrap.length)}${block}${html.slice(at + wrap.length)}`;
}

export function applyArticleSeoWeekly20261228Deepening(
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
  return injectBlock(html, block, patch.sprintId);
}

export const SEO_WEEKLY_2026_12_28_DEEP_PATHS = Object.keys(PATCHES);