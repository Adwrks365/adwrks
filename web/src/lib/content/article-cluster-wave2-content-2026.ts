import type { Locale } from "@/i18n/routing";
import { normalizePath } from "@/lib/content/paths";
import { htmlHasArticleLead, LEAD_ASIDE_RE } from "@/lib/content/article-content-blocks";

export const CLUSTER_WAVE2_MARKER = "adwrks-cluster-wave2-2026";

type Wave2Patch = {
  locales: Locale[];
  postMarker: string;
  block: Record<Locale, string>;
};

const PATCHES: Record<string, Wave2Patch> = {
  "/מהו-aeo-האם-יחליף-את-seo/": {
    locales: ["he"],
    postMarker: "elementor-21339",
    block: {
      he: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="aeo-he">
<h2 class="adwrks-cluster-wave2__title">איך בודקים הופעה בתשובות AI?</h2>
<p>אין ממשק ציבורי שמראה «דירוג ב-ChatGPT». בפועל אפשר לבדוק <strong>דגימה</strong>: האם העסק או האתר מוזכרים כשמחפשים ביטוי גילוי (בלי שם המותג) ובשאלת זיהוי לפי שם העסק. בכלי שלנו הרצת OpenAI היא דגימה בתשובת הדוח — לא אפליקציית ChatGPT ולא הבטחת חשיפה.</p>
<ul>
<li>בחרו עד שלושה ביטויי גילוי של לקוחות — לא שם העסק.</li>
<li>השוו מיקום אורגני בגוגל לעומת סקירת AI Overview לאותם ביטויים.</li>
<li>קראו אם המותג מופיע, מומלץ או רשום כאפשרות בשאלות AI בדוח.</li>
</ul>
<p>לפני שמשנים אסטרטגיה, <a href="/בדיקת-אתר/">היכנסו לכלי בדיקת הנראות</a> לדגימה. למדריך AI Overviews: <a href="/seo-2026-ai-answers/">SEO 2026 וסקירות AI</a>.</p>
</section>`,
      en: "",
    },
  },
  "/en/what-is-aeo/": {
    locales: ["en"],
    postMarker: "elementor-21339",
    block: {
      he: "",
      en: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="aeo-en">
<h2 class="adwrks-cluster-wave2__title">How do you check visibility in AI answers?</h2>
<p>There is no public ChatGPT ranking report. In practice you run a <strong>sample check</strong>: whether your business or site is mentioned for discovery phrases (without your brand name) and on a brand identification prompt. Our tool’s OpenAI step is a sample in the report — not the ChatGPT app and not a guaranteed placement.</p>
<ul>
<li>Pick up to three customer discovery phrases — not your brand name.</li>
<li>Compare organic Google positions with AI Overview presence for the same phrases.</li>
<li>Read whether the brand is listed, recommended, or cited in the AI section of the report.</li>
</ul>
<p>Before changing strategy, <a href="/en/website-check/">open our free visibility check</a> for a snapshot. For AI Overviews in depth, see <a href="/en/seo-2026-ai-answers/">SEO 2026 and AI Overviews</a>.</p>
</section>`,
    },
  },
  "/seo-2026-ai-answers/": {
    locales: ["he"],
    postMarker: "elementor-22368",
    block: {
      he: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="seo2026-he">
<h2 class="adwrks-cluster-wave2__title">צ׳קליסט: מוכנות לסקירות AI בגוגל</h2>
<ol>
<li>לכל שירות מרכזי — עמוד עם כותרת, תשובה קצרה בתחילת העמוד ופירוט אחר כך.</li>
<li>שאלות ותשובות אמיתיות (FAQ) עם ניסוח שנשמע כמו שאילתת חיפוש.</li>
<li>נתונים מובנים שמתאימים לתוכן (שירות, מאמר, FAQ) — בלי ספאם סכמות.</li>
<li>בדיקה חודשית: האם מופיעה סקירת AI Overview לביטויים שמביאים פניות — <a href="/בדיקת-אתר/">היכנסו לכלי בדיקת הנראות</a> (דגימה בלבד, ללא הבטחת הופעה).</li>
<li>תיעוד: האם האתר צוטט בסקירה או רק הופיע אורגנית מתחתיה.</li>
</ol>
<p>למושגים AEO מול SEO קלאסי: <a href="/מהו-aeo-האם-יחליף-את-seo/">מהו AEO</a>.</p>
</section>`,
      en: "",
    },
  },
  "/en/seo-2026-ai-answers/": {
    locales: ["en"],
    postMarker: "elementor-22368",
    block: {
      he: "",
      en: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="seo2026-en">
<h2 class="adwrks-cluster-wave2__title">Checklist: readiness for Google AI Overviews</h2>
<ol>
<li>Each core service has a page with a clear title, a short answer up front, then depth.</li>
<li>Real FAQ blocks phrased like search queries.</li>
<li>Structured data that matches the page type — no schema stuffing.</li>
<li>Monthly review: do AI Overviews appear for phrases that drive leads — <a href="/en/website-check/">open the free visibility check</a> (a snapshot only; not a guarantee of placement).</li>
<li>Log whether you were cited in the overview or only ranked below it.</li>
</ol>
<p>For AEO vs classic SEO, see <a href="/en/what-is-aeo/">what is AEO</a>.</p>
</section>`,
    },
  },
  "/קידום-אתרים-מדריך-למתחילים/": {
    locales: ["he"],
    postMarker: "elementor-21115",
    block: {
      he: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="beginners-he">
<h2 class="adwrks-cluster-wave2__title">בדיקה עצמית לפני שמגייסים מומחה</h2>
<p>שלוש שכבות שמשלימות זו את זו — בלי להחליף ליווי מקצועי:</p>
<ol>
<li><strong>נראות ומיקום (דגימה)</strong> — עד שלושה ביטויי גילוי בכלי בדיקת הנראות (למעלה): גוגל אורגני, סקירת AI (כשמוצגת) ותשובות OpenAI בדוח.</li>
<li><strong>מהירות וחוויית שימוש</strong> — <a href="/בדיקת-מהירות-אתר/">בדיקת מהירות</a> ל-Core Web Vitals כאינדיקציה לחוויית משתמש — לא כערובה לדירוג; תקלות טכניות קטנות אפשר לתעדף לפני תוכן חדש.</li>
<li><strong>מעקב שוטף</strong> — ב-Google Search Console: חשיפות, קליקים ושגיאות אינדוקס. הכלי החינמי נותן תמונת מצב חיצונית; Search Console נשאר מקור האמת של גוגל.</li>
</ol>
</section>`,
      en: "",
    },
  },
  "/en/seo-guide-for-beginners/": {
    locales: ["en"],
    postMarker: "elementor-21115",
    block: {
      he: "",
      en: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="beginners-en">
<h2 class="adwrks-cluster-wave2__title">Self-check before you hire an expert</h2>
<p>Three layers that complement each other — not a substitute for professional SEO:</p>
<ol>
<li><strong>Visibility snapshot</strong> — up to three discovery phrases in the free visibility check (above): organic Google, AI Overview (when shown), and OpenAI answers in the report.</li>
<li><strong>Speed and UX</strong> — <a href="/en/website-speed-test/">speed test</a> for Core Web Vitals as UX signals — not a ranking guarantee; fix critical technical issues before adding lots of new content.</li>
<li><strong>Ongoing measurement</strong> — Google Search Console for impressions, clicks, and indexing. The free check is an external snapshot; Search Console remains Google’s source of truth.</li>
</ol>
</section>`,
    },
  },
  "/en/future-of-seo-2025/": {
    locales: ["en"],
    postMarker: "elementor-21817",
    block: {
      he: "",
      en: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="future-seo-en">
<h2 class="adwrks-cluster-wave2__title">From trends to a baseline check</h2>
<p>Long-term SEO trends only help if you know your starting point. After a visibility snapshot (see above), run <a href="/en/website-speed-test/">PageSpeed testing</a> — speed and visibility are related but measured separately.</p>
<p>Practical playbook: <a href="/en/seo-2026-ai-answers/">SEO 2026 and AI Overviews</a> · concepts: <a href="/en/what-is-aeo/">what is AEO</a>.</p>
</section>`,
    },
  },
  "/עתיד-ה-seo-כך-ייראה-הקידום-האורגני-ב-2025-ומעב/": {
    locales: ["he"],
    postMarker: "elementor-21817",
    block: {
      he: `<section class="adwrks-cluster-wave2" data-adwrks-content="${CLUSTER_WAVE2_MARKER}" data-adwrks-wave2="future-seo-he">
<h2 class="adwrks-cluster-wave2__title">ממגמות לבדיקת מצב בפועל</h2>
<p>אחרי קריאת המגמות ובדיקת הנראות (למעלה), המשיכו עם <a href="/בדיקת-מהירות-אתר/">בדיקת מהירות</a>. המשך מעשי: <a href="/seo-2026-ai-answers/">SEO 2026 וסקירות AI</a> · <a href="/מהו-aeo-האם-יחליף-את-seo/">מהו AEO</a>.</p>
</section>`,
      en: "",
    },
  },
};

function injectWave2Block(html: string, block: string): string {
  const wave2Id = block.match(/data-adwrks-wave2="([^"]+)"/)?.[1];
  if (wave2Id && html.includes(`data-adwrks-wave2="${wave2Id}"`)) return html;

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

/** Wave 2 — deepen AEO / AI / beginner articles (no URL or date changes). */
export function applyArticleClusterWave2Content2026(html: string, pagePath: string, locale: Locale): string {
  const key = normalizePath(pagePath);
  const patch = PATCHES[key];
  if (!patch || !patch.locales.includes(locale)) return html;
  if (!html.includes(patch.postMarker)) return html;
  const block = patch.block[locale];
  if (!block) return html;
  return injectWave2Block(html, block);
}

export const CLUSTER_WAVE2_PATHS = Object.keys(PATCHES);