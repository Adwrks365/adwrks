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
<h2>לאן להמשיך לפי מה שאתם בונים?</h2>
<p>מחירון ומחשבון מתאימים בעיקר לאתר תדמית ולאומדן ראשוני. חנות עם סליקה ומשלוחים דורשת אפיון נפרד — הטבלה עוזרת לבחור את הצעד הבא.</p>
<table>
<thead><tr><th>מה אתם צריכים</th><th>מה מתאים במאמר</th><th>המשך מומלץ</th></tr></thead>
<tbody>
<tr><td>אתר תדמית או הצעת מחיר כללית</td><td>מחשבון + מדריך זה</td><td><a href="/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/">מחירון וורדפרס</a></td></tr>
<tr><td>אתר מכירות / חנות מקוונת</td><td>אין אומדן אוטומטי מלא</td><td><a href="${STORE_2027}">מדריך הקמת חנות 2027</a> · <a href="/website-building/#online-store">אפיון חנות</a></td></tr>
<tr><td>הצעת מחיר מסודרת</td><td>אחרי שאלות אפיון</td><td><a href="/contact-us/">יצירת קשר</a></td></tr>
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
<h2>מחיר קידום אתרים — בקצרה</h2>
<p><strong>אין מחיר אחיד.</strong> מחירון SEO באתר מציין החל מ-2,000 ₪ + מע\"מ לחודש לשירות קידום אורגני; מאמר זה מסביר גורמים (תחרות, מצב אתר, תוכן, קישורים, שפות) — לא חוזה.</p>
<h3>איזה עמוד מתאים לכם?</h3>
<ul>
<li>להבין מה משפיע על המחיר — כאן + <a href="/מחירון-שיווק-דיגיטלי/">מחירון שיווק דיגיטלי</a>.</li>
<li>להזמין ניהול SEO — <a href="/seo/">שירות SEO</a> ו<a href="/בדיקת-אתר/">בדיקת נראות</a> לפני החלטה.</li>
<li>לעדכון על חיפוש ו-AI ב-2027 — <a href="${SEO_AI_2027}">מדריך קידום אורגני וחיפוש AI</a> (משלים את <a href="/seo-2026-ai-answers/">מדריך 2026</a>).</li>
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
<h2>בוחרים סוכנות שיווק דיגיטלי</h2>
<p>מאמר זה נותן הקשר והשוואות. כשמוכנים ליצירת קשר או הצעת מחיר, אלה נקודות המוצא העיקריות באתר:</p>
<ul>
<li><a href="/">דף הבית</a> — סוכנות שיווק דיגיטלי (מגוון שירותים, לא רק בניית אתרים).</li>
<li><a href="/שירותי-שיווק-דיגיטלי/">מפת שירותים</a> — Google Ads, SEO, סושיאל, אתרים, אחסון.</li>
<li><a href="/שיווק-דיגיטלי-לעסקים/">מדריך שיווק דיגיטלי לעסקים</a> — ארגון ערוצים ותקציב לפני פנייה.</li>
</ul>
<p>אין כאן הצעת מחיר מחייבת ואין הבטחת תוצאות בחיפוש או במנועי AI.</p>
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
<h2>עלות הקליק מול תכנון תקציב</h2>
<p>מאמר זה מסביר <strong>גורמי עלות וקליק</strong> (תחרות, סוג קמפיין, גיאוגרפיה). לתכנון סכום יומי ויעדים עסקיים — מדריך נפרד:</p>
<ul>
<li><a href="${BUDGET_GADS}">כמה תקציב לפרסום בגוגל לעסקים</a> — יעד, מדידה ותקציב מדיה.</li>
<li><a href="/google-ads/">שירות Google Ads</a> — ניהול קמפיין, מדידה וסוגי פרסום.</li>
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
<p>מדריך זה עוזר לארגן ערוצים ותקציב. לבחירת ספק: <a href="/">Adwrks 365 — סוכנות שיווק דיגיטלי</a>, <a href="/שירותי-שיווק-דיגיטלי/">שירותי שיווק דיגיטלי</a>, <a href="/contact-us/">ייעוץ ללא התחייבות</a>. Google Partner מאז 2018 — עובדה על השירות, לא הבטחת תוצאה.</p>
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