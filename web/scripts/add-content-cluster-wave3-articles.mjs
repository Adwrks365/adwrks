/**
 * Content cluster wave 3 — two new HE+EN article pairs (ranking check + keyword selection).
 * Run from web/: node scripts/add-content-cluster-wave3-articles.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const HE_DATA = path.join(ROOT, "src", "data", "content");
const EN_DATA = path.join(ROOT, "src", "data", "content-en");
const ROUTES_TS = path.join(ROOT, "src", "i18n", "routes.ts");
const GENERATE_I18N = path.join(__dirname, "generate-i18n-data.mjs");

const MARKER = "adwrks-cluster-wave3-2026-12";
const HERO = "https://adwrks.co.il/wp-content/uploads/seo-future-1.webp";
const PUBLISHED = "2026-12-06T09:30:00";

function section(inner, elementorId) {
  return `<div data-elementor-type="wp-post" data-elementor-id="${elementorId}" class="elementor elementor-${elementorId}" data-elementor-post-type="post">
<section class="elementor-section elementor-top-section elementor-element elementor-section-boxed elementor-section-height-default" data-element_type="section">
<div class="elementor-container elementor-column-gap-default">
<div class="elementor-column elementor-col-100 elementor-top-column">
<div class="elementor-widget-wrap elementor-element-populated">
<!-- ${MARKER} -->
${inner}
</div></div></div></section></div>`;
}

function hero(img, alt) {
  return `<div class="elementor-element elementor-widget elementor-widget-image" data-widget_type="image.default"><figure class="wp-caption"><img src="${img.replace("https://adwrks.co.il", "")}" alt="${alt}" width="1200" height="630" loading="eager" decoding="async"/></figure></div>`;
}

function h2(text) {
  return `<div class="elementor-element elementor-widget elementor-widget-heading" data-widget_type="heading.default"><h2 class="elementor-heading-title elementor-size-default">${text}</h2></div>`;
}

function h3(text) {
  return `<div class="elementor-element elementor-widget elementor-widget-heading" data-widget_type="heading.default"><h3 class="elementor-heading-title elementor-size-default">${text}</h3></div>`;
}

function prose(html) {
  return `<div class="elementor-element elementor-widget elementor-widget-text-editor" data-widget_type="text-editor.default">${html}</div>`;
}

function faqSchema(questions) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

function seoRecord(url, meta) {
  return {
    url,
    title: meta.title,
    metaDescription: meta.description,
    robots: "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
    canonical: url,
    ogTitle: meta.title,
    ogDescription: meta.description,
    ogImage: HERO,
    jsonLd: [faqSchema(meta.faq)],
  };
}

const RANK_HE_PATH = "/איך-לבדוק-מיקום-בגוגל-בחינם/";
const RANK_EN_PATH = "/en/how-to-check-google-rankings-free/";
const PHRASE_HE_PATH = "/בחירת-ביטויי-חיפוש-לקידום/";
const PHRASE_EN_PATH = "/en/choosing-search-phrases-seo/";

const rankHeBody = [
  hero(HERO, "בדיקת מיקום אתר בגוגל — איור מדריך SEO"),
  prose(
    `<p>רוצים לדעת <strong>איפה האתר מופיע בגוגל</strong> בלי לפתוח עשרות לשוניות? במדריך זה נסביר למה המיקום משתנה, אילו שיטות בדיקה חינמיות קיימות, ואיך לקבל <strong>דגימה מסודרת</strong> עם עד שלושה ביטויי חיפוש — בלי להבטיח דירוגים ובלי להחליף את Google Search Console.</p>
<p>כדי לבדוק מיד: <a href="/בדיקת-אתר/">היכנסו לכלי בדיקת הנראות</a> של Adwrks 365, הזינו כתובת אתר וביטויים, וקבלו דוח שמציג מיקום אורגני (כשזמין), אינדיקציות לסקירת AI ותשובות OpenAI בדוח — כולם <em>תמונת מצב</em>, לא הבטחת תוצאה.</p>`,
  ),
  h2("למה המיקום בגוגל נראה שונה כל פעם?"),
  prose(
    `<p>גוגל מותאם אישית: אזור גיאוגרפי, מכשיר, היסטוריית חיפוש וסוג התוצאה (מפות, חנות, סקירת AI) משנים את מה שרואים. לכן «מיקום 3» במסך שלכם לא בהכרח זהה למה שלקוח בצפון רואה.</p>
<ul>
<li><strong>חיפוש מקומי</strong> — ביטויים עם שם עיר או «לידי» מציגים לעיתים כרטיסי מפות לפני התוצאות האורגניות.</li>
<li><strong>סקירות AI</strong> — כשגוגל מציגה AI Overview, חלק מהקליקים עוברים אליה; הופעה שם אינה מובטחת ואינה אותו דבר כמו דירוג אורגני קלאסי.</li>
<li><strong>שינויי אלגוריתם ותוכן מתחרים</strong> — מגמות עולות ויורדות; בדיקה חד-פעמית היא נקודת זמן, לא חוזה עתידי.</li>
</ul>`,
  ),
  h2("שיטות לבדיקת מיקום בחינם — ידנית מול כלי"),
  prose(
    `<p><strong>חיפוש ידני (מצב גלישה בסטרגלת / חלון פרטי)</strong> — מתאים להצצה מהירה. חסרונות: מיקום לא מדויק, קשה לתעד, קל להטעות את עצמכם בגלל התאמה אישית.</p>
<p><strong>Google Search Console</strong> — מקור רשמי של גוגל לחשיפות, קליקים ושאילתות בפועל; דורש אימות אתר. לא מראה «מיקום 7» לכל ביטוי בכל רגע, אבל כן מראה לאילו שאילתות אתם מופיעים.</p>
<p><strong>כלי בדיקת נראות חיצוני</strong> — מאגד דגימה אורגנית, סימנים לסקירת AI ותשובות מודל בשאילתות שנבחרו. שימושי לפני פגישת אסטרטגיה או אחרי עדכון תוכן. להשוואה בין ערוצים: <a href="/קידום-ממומן-מול-קידום-אורגני/">קידום ממומן מול אורגני</a>.</p>`,
  ),
  h2("בדיקה בשלבים עם כלי בדיקת הנראות"),
  prose(
    `<ol>
<li>רשמו שלושה <a href="/בחירת-ביטויי-חיפוש-לקידום/">ביטויי גילוי</a> — מה שהלקוחות מחפשים בלי שם המותג.</li>
<li>היכנסו ל<a href="/בדיקת-אתר/">כלי בדיקת הנראות</a>, הזינו דומיין ושם עסק (לזיהוי בתשובות AI).</li>
<li>הריצו דוח ושמרו תאריך — בפעם הבאה תשוו מגמה, לא רק מספר בודד.</li>
<li>אם המיקום נמוך אך האתר טכנית תקין, בדקו גם <a href="/בדיקת-מהירות-אתר/">מהירות טעינה</a> ותוכן (מדריך <a href="/קידום-אתרים-מדריך-למתחילים/">SEO למתחילים</a>).</li>
</ol>`,
  ),
  h2("שלושה ביטויים שכדאי לבדוק קודם"),
  prose(
    `<ul>
<li><strong>שירות + אזור</strong> — למשל «שינוע דירה חיפה» לעסק מקומי (לא שם החברה).</li>
<li><strong>בעיה שהלקוח רוצה לפתור</strong> — «איך לבטל קנס חניה» לעורך דין בתחום (דוגמה להמחשה בלבד).</li>
<li><strong>שאילתת השוואה או מחיר</strong> — ביטוי עם כוונת מחקר קרוב לרכישה, בלי הבטחה שתדרגו ראשונים.</li>
</ul>
<p>לחיבור לפרופיל עסקי ומפות: <a href="/מדריך-קידום-העסק-בגוגל/">מדריך קידום העסק בגוגל</a> ו<a href="/seo/">שירותי SEO</a> של הסוכנות.</p>`,
  ),
  h2("מה הכלי בודק — ומה לא"),
  prose(
    `<p>הדוח מציג <strong>דגימה</strong> של נראות בחיפוש ובמודלים שנבחרו בתצורת הכלי. הוא <strong>לא</strong> מחליף Search Console, לא מבטיח דירוג בעתיד, ולא מודד מיקום בפרופיל Google Business או במפות כמדד נפרד. מטרתו: נקודת פתיחה שקופה לשיחה עם צוות פנימי או עם <a href="/seo/">מומחי קידום</a>.</p>`,
  ),
  h2("מתי צריך Google Search Console או ליווי מקצועי?"),
  prose(
    `<p>כשצריך מגמות לאורך זמן, זיהוי שגיאות אינדוקס, או מפת דרכים לתוכן — Search Console וליווי SEO הם השלב הבא. הכלי החינמי מתאים לבעלי עסקים שרוצים לראות «איפה אנחנו עכשיו» לפני תקציב. רוצים להריץ דגימה? <a href="/בדיקת-אתר/">היכנסו לכלי בדיקת הנראות</a>.</p>`,
  ),
  h2("שאלות נפוצות"),
  h3("האם בדיקה חינמית מספיקה כדי להחליט על קידום?"),
  prose(
    `<p>היא מתאימה לתמונת מצב ראשונית. החלטות תקציב ואסטרטגיה ארוכות טווח צריכות גם נתוני Search Console, תחרות ומטרות עסקיות — ללא הבטחת דירוג.</p>`,
  ),
  h3("למה אני רואה מיקום שונה במובייל ובמחשב?"),
  prose(`<p>בגלל התאמה אישית, מיקום גיאוגרפי ולעיתים פריסת SERP שונה. תעדו שני מכשירים באותו אזור כדגימה, לא כמדד מוחלט.</p>`),
  h3("האם הכלי מבטיח הופעה בסקירת AI של גוגל?"),
  prose(`<p>לא. הוא מראה אם זוהתה סקירת AI או אזכור בדוח לפי השאילתות שבחרתם — בלי הבטחת מיקום או ציטוט.</p>`),
].join("\n");

const rankEnBody = [
  hero(HERO, "Checking Google rankings — SEO guide illustration"),
  prose(
    `<p>Wondering <strong>where your site shows up on Google</strong> without opening endless incognito tabs? This guide explains why positions shift, which free methods exist, and how to run a <strong>structured snapshot</strong> with up to three phrases — no ranking guarantees and no substitute for Google Search Console.</p>
<p>To check now: <a href="/en/website-check/">open our free visibility check</a>, enter your site URL and phrases, and review organic placement (when available), AI Overview signals, and OpenAI answers in the report — all as a <em>point-in-time sample</em>, not a promise.</p>`,
  ),
  h2("Why your Google position looks different every time"),
  prose(
    `<p>Google personalizes results: location, device, search history, and SERP features (Maps, Shopping, AI Overviews) change what you see. «Position 3» on your screen is not necessarily what a customer elsewhere sees.</p>
<ul>
<li><strong>Local intent</strong> — city names or «near me» queries often surface map packs before classic blue links.</li>
<li><strong>AI Overviews</strong> — when shown, they absorb clicks; appearing there is not guaranteed and is not the same as a stable organic rank.</li>
<li><strong>Competition and algorithm updates</strong> — trends move; a one-off check is a timestamp, not a forecast.</li>
</ul>`,
  ),
  h2("Free ranking check methods — manual vs tools"),
  prose(
    `<p><strong>Manual search (private/incognito)</strong> — fine for a quick look. Downsides: imprecise, hard to log, easy to misread because of personalization.</p>
<p><strong>Google Search Console</strong> — Google’s source for impressions, clicks, and queries you actually earned; requires site verification. It does not label every query «position 7» at every moment, but shows where you have visibility.</p>
<p><strong>External visibility tools</strong> — bundle an organic sample, AI Overview hints, and model answers for phrases you choose. Useful before strategy meetings. Compare channels in our <a href="/en/paid-vs-organic-seo/">paid vs organic SEO</a> article.</p>`,
  ),
  h2("Step-by-step with the visibility check"),
  prose(
    `<ol>
<li>List three <a href="/en/choosing-search-phrases-seo/">discovery phrases</a> — what buyers search before they know your brand.</li>
<li><a href="/en/website-check/">Open the visibility check</a>, add your domain and business name (for AI identification prompts).</li>
<li>Run the report and note the date — next time compare trends, not a single number.</li>
<li>If ranks are weak but the site is technically sound, also run a <a href="/en/website-speed-test/">speed test</a> and review content basics in our <a href="/en/seo-guide-for-beginners/">SEO beginner guide</a>.</li>
</ol>`,
  ),
  h2("Three phrases worth checking first"),
  prose(
    `<ul>
<li><strong>Service + area</strong> — e.g. «emergency plumber Austin» for a local business (not your brand name).</li>
<li><strong>Problem-led query</strong> — what your customer wants solved, illustrated with realistic wording — not a promise you will rank #1.</li>
<li><strong>Comparison or pricing intent</strong> — mid-funnel research phrases relevant to your offer.</li>
</ul>
<p>Connect maps and Business Profile work via our <a href="/en/google-business-promotion-guide/">Google business promotion guide</a> and <a href="/en/seo/">SEO services</a>.</p>`,
  ),
  h2("What the tool checks — and what it does not"),
  prose(
    `<p>The report shows a <strong>sample</strong> of search and model visibility for the phrases configured in the tool. It does <strong>not</strong> replace Search Console, guarantee future rankings, or report Google Maps / Business Profile ranks as a separate metric. Use it as a transparent starting point — then involve <a href="/en/seo/">professional SEO</a> when you need a roadmap.</p>`,
  ),
  h2("When you need Search Console or an agency"),
  prose(
    `<p>For long-term trends, indexing errors, and content planning, Search Console and guided SEO are the next step. The free check fits owners who want a baseline before budget decisions. Ready for a snapshot? <a href="/en/website-check/">Open the visibility check</a>.</p>`,
  ),
  h2("FAQ"),
  h3("Is a free check enough to decide on SEO?"),
  prose(
    `<p>It is enough for an initial baseline. Budget and strategy calls still need Search Console data, competitive context, and business goals — without promising rankings.</p>`,
  ),
  h3("Why do I see different positions on phone vs desktop?"),
  prose(`<p>Personalization, location, and sometimes different SERP layouts. Log both as samples in the same region, not as absolute truth.</p>`),
  h3("Does the tool guarantee Google AI Overview placement?"),
  prose(`<p>No. It reports whether an overview or mention was detected in the report for your chosen queries — not guaranteed placement or citation.</p>`),
].join("\n");

const phraseHeBody = [
  hero(HERO, "בחירת ביטויי חיפוש לקידום אתר — מדריך"),
  prose(
    `<p>בחירת <strong>ביטויי חיפוש</strong> היא הבסיס לכל בדיקת נראות ולכל תוכנית <a href="/seo/">קידום אורגני</a>. במדריך מעשי זה תלמדו להפריד בין שם מותג לשאילתות גילוי, לבחור ניסוח מקומי או ארצי, ולהזין עד שלושה ביטויים ל<a href="/בדיקת-אתר/">כלי בדיקת הנראות</a> — בלי להמציא נפחי חיפוש ובלי להבטיח דירוג.</p>`,
  ),
  h2("שירות מול מותג — מה בודקים קודם?"),
  prose(
    `<p>שאילתת <strong>מותג</strong> («שם החברה + ביקורות») מראה אם אנשים שכבר מכירים אתכם מוצאים אתכם. <strong>ביטויי גילוי</strong> («רואה חשבון בחיפה», «עורך דין עבודה קריות») מראים אם לקוחות חדשים מגיעים מאורגני. לבדיקה חיצונית בכלי, העדיפו גילוי — לא את שם המותג בלבד.</p>`,
  ),
  h2("מקומי מול ארצי"),
  prose(
    `<ul>
<li><strong>עסק עם אזור שירות</strong> — שלבו עיר, אזור או «בקרבתי» רק אם זה נשמע טבעי בשפה של הלקוחות.</li>
<li><strong>שירות ארצי / אונליין</strong> — הימנעו מצירופי עיר מיותרים; התמקדו בבעיה ובסוג הפתרון.</li>
<li><strong>מפות ופרופיל עסקי</strong> — ביטויים מקומיים קשורים גם ל<a href="/פרסום-בגוגל-מפות/">פרסום בגוגל מפות</a>, לא רק לאתר.</li>
</ul>`,
  ),
  h2("איך לנסח שלושה ביטויים לדוח"),
  prose(
    `<ol>
<li>שאלו את צוות המכירות: «מה הלקוח הקליד לפני שהתקשר?» — רשמו 5–10 ניסוחים.</li>
<li>בחרו שלושה שונים: אחד מקומי, אחד לפי בעיה, אחד לפי סוג שירות.</li>
<li>הזינו אותם ב<a href="/בדיקת-אתר/">כלי בדיקת הנראות</a> עם כתובת האתר ושם העסק.</li>
<li>שמרו צילום או PDF מהדוח עם תאריך — להשוואה בעוד חודש, לא כהבטחת שיפור.</li>
</ol>
<p>אחרי שיש ביטויים, ראו גם <a href="/איך-לבדוק-מיקום-בגוגל-בחינם/">איך לבדוק מיקום בגוגל בחינם</a>.</p>`,
  ),
  h2("טעויות נפוצות בבחירת מילות מפתח"),
  prose(
    `<ul>
<li><strong>ביטוי רחב מדי</strong> — «עורך דין» במקום «ייעוץ עורך דין נדל״ן מסחרי תל אביב» (דוגמה להמחשה).</li>
<li><strong>רק מותג</strong> — לא מודד גילוי לקוחות חדשים.</li>
<li><strong>העתקה ממתחרה גדול</strong> — אותו ביטוי ייתן תוצאה שונה לעסק קטן; התאימו ליכולת ולנישה.</li>
<li><strong>התעלמות מכוונת</strong> — ביטוי עם כוונת «איך» / «מחיר» דורש תוכן שעונה באמת, לא דף שיווקי דק.</li>
</ul>
<p>יסודות נוספים: <a href="/קידום-אתרים-מדריך-למתחילים/">מדריך קידום למתחילים</a> ו<a href="/seo-2026-ai-answers/">SEO 2026 וסקירות AI</a>.</p>`,
  ),
  h2("הרצה חוזרת במעקב"),
  prose(
    `<p>ביטויים טובים משתנים עם עונה, מוצר חדש או אזור שירות מורחב. הקפידו על מחזור בדיקה (למשל פעם בחודש) עם <strong>אותם</strong> שלושה ביטויים, ורק אז החליפו אחד כדי לבדוק השערה חדשה. Search Console ישלים את התמונה לפי שאילתות אמיתיות מגוגל.</p>
<p><a href="/בדיקת-אתר/">הריצו שוב את כלי בדיקת הנראות</a> כשעדכנתם עמוד שירות מרכזי.</p>`,
  ),
  h2("מתי לפנות לליווי מקצועי?"),
  prose(
    `<p>כשצריך מפת תוכן, בניית קישורים, או אופטימיזציה טכנית — צוות <a href="/seo/">SEO</a> יכול לבנות רשימת ביטויים מחקרית מלאה. הכלי והמאמר הזה נותנים נקודת התחלה שקופה בלי התחייבות לתוצאות.</p>`,
  ),
  h2("שאלות נפוצות"),
  h3("כמה ביטויים מותר להזין בכלי?"),
  prose(`<p>עד שלושה ביטויי גילוי בבדיקה — מתאים לדגימה ממוקדת, לא לכל רשימת המילים שלכם.</p>`),
  h3("האם צריך כלי בתשלום למחקר מילים?"),
  prose(`<p>כלי מתקדמים עוזרים בהיקפים, אבל לעסק מקומי מתחילים לעיתים קרובות משיחות עם לקוחות, Search Console ודגימה בכלי החינמי שלנו.</p>`),
  h3("האם ביטוי באנגלית ועברית שווים?"),
  prose(`<p>לא תמיד — הקהל בישראל מחפש בשתי השפות. בחרו ניסוח שבו הלקוחות שלכם באמת משתמשים.</p>`),
].join("\n");

const phraseEnBody = [
  hero(HERO, "Choosing SEO search phrases — guide"),
  prose(
    `<p><strong>Search phrase selection</strong> underpins every visibility check and every <a href="/en/seo/">organic SEO</a> plan. In this practical guide you will separate brand vs discovery queries, choose local vs national wording, and enter up to three phrases in our <a href="/en/website-check/">visibility check</a> — without inventing search volumes or promising rankings.</p>`,
  ),
  h2("Service vs brand — what to check first"),
  prose(
    `<p><strong>Brand queries</strong> («company name reviews») show whether people who already know you can find you. <strong>Discovery phrases</strong> («accountant in Phoenix», «HVAC repair near me») show whether new customers can reach you organically. For the external tool, prioritize discovery — not brand alone.</p>`,
  ),
  h2("Local vs national intent"),
  prose(
    `<ul>
<li><strong>Location-based businesses</strong> — add city, neighborhood, or «near me» only when customers actually search that way.</li>
<li><strong>National / online services</strong> — skip forced city modifiers; focus on problem and solution type.</li>
<li><strong>Maps and Business Profile</strong> — local phrases tie into <a href="/en/google-maps-advertising/">Google Maps visibility</a>, not only your website.</li>
</ul>`,
  ),
  h2("How to phrase three report queries"),
  prose(
    `<ol>
<li>Ask sales: «What did the lead type before calling?» — list 5–10 real wordings.</li>
<li>Pick three angles: one local, one problem-led, one service-type query.</li>
<li>Enter them in the <a href="/en/website-check/">visibility check</a> with your URL and business name.</li>
<li>Save the dated report — compare next month; that is trend tracking, not a guaranteed lift.</li>
</ol>
<p>Next step: <a href="/en/how-to-check-google-rankings-free/">how to check Google rankings for free</a>.</p>`,
  ),
  h2("Common keyword selection mistakes"),
  prose(
    `<ul>
<li><strong>Query too broad</strong> — «lawyer» instead of a specific practice + region customers use.</li>
<li><strong>Brand only</strong> — does not measure new-customer discovery.</li>
<li><strong>Copying a national competitor</strong> — the same phrase behaves differently for a small business; match your niche.</li>
<li><strong>Ignoring intent</strong> — «how» / «price» queries need real answers, not thin sales pages.</li>
</ul>
<p>More foundations: <a href="/en/seo-guide-for-beginners/">SEO guide for beginners</a> and <a href="/en/seo-2026-ai-answers/">SEO 2026 &amp; AI Overviews</a>.</p>`,
  ),
  h2("Re-running checks over time"),
  prose(
    `<p>Good phrases shift with seasonality, new offers, or expanded service areas. Re-test monthly with the <strong>same three</strong> queries, then swap one phrase when testing a new hypothesis. Search Console complements this with queries Google actually served.</p>
<p><a href="/en/website-check/">Run the visibility check again</a> after you update a core service page.</p>`,
  ),
  h2("When to get professional support"),
  prose(
    `<p>For content roadmaps, authority building, or technical SEO, our <a href="/en/seo/">SEO team</a> can run full keyword research. This article and the free tool give you a transparent starting point — no outcome guarantees.</p>`,
  ),
  h2("FAQ"),
  h3("How many phrases can I enter in the tool?"),
  prose(`<p>Up to three discovery phrases per run — meant for a focused snapshot, not your entire keyword universe.</p>`),
  h3("Do I need a paid keyword tool?"),
  prose(`<p>Paid tools help at scale, but many local businesses start with customer interviews, Search Console, and our free visibility sample.</p>`),
  h3("Are Hebrew and English queries interchangeable?"),
  prose(`<p>Not always — in Israel audiences search in both languages. Use the wording your customers actually type.</p>`),
].join("\n");

const ARTICLES = [
  {
    id: 22850,
    hePath: RANK_HE_PATH,
    enPath: RANK_EN_PATH,
    slug: encodeURIComponent("איך-לבדוק-מיקום-בגוגל-בחינם"),
    enSlug: "how-to-check-google-rankings-free",
    titleHe: "איך לבדוק את מיקום האתר בגוגל בחינם? | מדריך מעשי",
    titleEn: "How to Check Your Google Rankings for Free | Practical Guide",
    excerptHe:
      "מדריך לבדיקת מיקום בגוגל בחינם: למה הדירוג משתנה, Search Console מול כלי חיצוני, ובדיקה בשלבים עם כלי בדיקת הנראות — בלי הבטחת דירוג.",
    excerptEn:
      "Free Google ranking checks: why positions shift, Search Console vs external tools, and step-by-step visibility snapshots — no ranking guarantees.",
    bodyHe: rankHeBody,
    bodyEn: rankEnBody,
    metaHe: {
      title: "איך לבדוק מיקום אתר בגוגל בחינם? ⋆ Adwrks 365",
      description:
        "איך לבדוק את מיקום האתר בגוגל בחינם: שיטות ידניות, Search Console וכלי בדיקת נראות עם עד 3 ביטויים. דגימה בלבד — לא הבטחת דירוג.",
      faq: [
        {
          q: "האם בדיקה חינמית מספיקה כדי להחליט על קידום?",
          a: "היא מתאימה לתמונת מצב ראשונית; אסטרטגיה ארוכת טווח דורשת גם Search Console ומטרות עסקיות — בלי הבטחת דירוג.",
        },
        {
          q: "למה אני רואה מיקום שונה במובייל ובמחשב?",
          a: "התאמה אישית, מיקום ופריסת SERP שונה; תעדו דגימות, לא מספר מוחלט.",
        },
        {
          q: "האם הכלי מבטיח הופעה בסקירת AI?",
          a: "לא — הוא מדווח על דגימה לפי השאילתות שבחרתם, בלי הבטחת מיקום או ציטוט.",
        },
      ],
    },
    metaEn: {
      title: "How to Check Google Rankings for Free ⋆ Adwrks 365",
      description:
        "Check your Google rankings for free: manual checks, Search Console, and our visibility tool with up to 3 phrases. Snapshots only — no ranking guarantees.",
      faq: [
        {
          q: "Is a free check enough to decide on SEO?",
          a: "It works for a first baseline; long-term strategy still needs Search Console and business goals — without promising rankings.",
        },
        {
          q: "Why different positions on mobile vs desktop?",
          a: "Personalization, location, and SERP layout; log samples, not absolute ranks.",
        },
        {
          q: "Does the tool guarantee AI Overview placement?",
          a: "No — it reports detection in the sample for your queries, not guaranteed placement.",
        },
      ],
    },
  },
  {
    id: 22851,
    hePath: PHRASE_HE_PATH,
    enPath: PHRASE_EN_PATH,
    slug: encodeURIComponent("בחירת-ביטויי-חיפוש-לקידום"),
    enSlug: "choosing-search-phrases-seo",
    titleHe: "איך לבחור ביטויי חיפוש לקידום העסק? | מדריך מעשי",
    titleEn: "How to Choose Search Phrases for SEO | Practical Guide",
    excerptHe:
      "בחירת ביטויי חיפוש לעסק: שירות מול מותג, מקומי מול ארצי, שלושה ביטויים לכלי בדיקת הנראות וטעויות נפוצות — בלי הבטחות דירוג.",
    excerptEn:
      "Choose search phrases for your business: brand vs discovery, local vs national, three queries for the visibility tool, and common mistakes — no ranking promises.",
    bodyHe: phraseHeBody,
    bodyEn: phraseEnBody,
    metaHe: {
      title: "בחירת ביטויי חיפוש לקידום העסק ⋆ Adwrks 365",
      description:
        "מדריך לבחירת ביטויי חיפוש לקידום: גילוי מול מותג, ניסוח מקומי, 3 ביטויים לכלי בדיקת הנראות ומעקב חוזר — תוכן מקורי מ-Adwrks 365.",
      faq: [
        { q: "כמה ביטויים מותר בכלי?", a: "עד שלושה ביטויי גילוי בכל הרצה — דגימה ממוקדת." },
        {
          q: "האם חייבים כלי מחקר מילים בתשלום?",
          a: "לא בהכרח לעסק מקומי; מתחילים משיחות עם לקוחות, Search Console והכלי החינמי.",
        },
        { q: "עברית ואנגלית — אותם ביטויים?", a: "לא תמיד; בחרו את השפה והניסוח שהלקוחות משתמשים בהם." },
      ],
    },
    metaEn: {
      title: "Choosing Search Phrases for SEO ⋆ Adwrks 365",
      description:
        "How to choose search phrases: discovery vs brand, local wording, three visibility-tool queries, and follow-up checks — practical guide by Adwrks 365.",
      faq: [
        { q: "How many phrases per tool run?", a: "Up to three discovery phrases — a focused snapshot." },
        { q: "Do I need a paid keyword tool?", a: "Not always for local businesses; start with customer language and Search Console." },
        { q: "Are bilingual queries the same?", a: "Often not — pick the language your customers actually search in." },
      ],
    },
  },
];

function linkFromPath(hePath) {
  const seg = hePath.slice(1, -1);
  return `https://adwrks.co.il/${encodeURIComponent(seg)}/`;
}

function injectPostEnIds() {
  let src = fs.readFileSync(GENERATE_I18N, "utf8");
  for (const a of ARTICLES) {
    const entry = `  ${a.id}: { slug: "${a.enSlug}", title: "${a.titleEn.replace(/\|/g, "—")}" },`;
    if (src.includes(`${a.id}:`)) continue;
    src = src.replace(
      /const POST_EN = \{\n/,
      `const POST_EN = {\n${entry}\n`,
    );
  }
  fs.writeFileSync(GENERATE_I18N, src, "utf8");
}

function injectRoutePairs() {
  let src = fs.readFileSync(ROUTES_TS, "utf8");
  const m = src.match(/export const ROUTE_PAIRS: RoutePair\[\] = (\[[\s\S]*?\]);/);
  if (!m) throw new Error("ROUTE_PAIRS block not found");
  const pairs = JSON.parse(m[1]);
  for (const a of ARTICLES) {
    if (pairs.some((p) => p.contentId === `post-${a.id}`)) continue;
    pairs.push({ he: a.hePath, en: a.enPath, contentId: `post-${a.id}` });
  }
  src = src.replace(m[1], JSON.stringify(pairs, null, 2));
  fs.writeFileSync(ROUTES_TS, src, "utf8");
}

const postsPath = path.join(HE_DATA, "posts.json");
const seoPath = path.join(HE_DATA, "seo.json");
const urlsPath = path.join(HE_DATA, "urls.json");
const enPostsPath = path.join(EN_DATA, "posts.json");
const enSeoPath = path.join(EN_DATA, "seo.json");
const enUrlsPath = path.join(EN_DATA, "urls.json");

const posts = JSON.parse(fs.readFileSync(postsPath, "utf8"));
const seo = JSON.parse(fs.readFileSync(seoPath, "utf8"));
const urls = JSON.parse(fs.readFileSync(urlsPath, "utf8"));
const enPosts = JSON.parse(fs.readFileSync(enPostsPath, "utf8"));
const enSeo = JSON.parse(fs.readFileSync(enSeoPath, "utf8"));
const enUrls = JSON.parse(fs.readFileSync(enUrlsPath, "utf8"));

const report = { addedHe: [], addedEn: [], skipped: [] };

for (const a of ARTICLES) {
  if (posts.some((p) => p.id === a.id || p.content?.includes(MARKER) && p.link?.includes(a.slug))) {
    report.skipped.push(a.id);
    continue;
  }

  const heLink = linkFromPath(a.hePath);
  const enLink = `https://adwrks.co.il${a.enPath}`;

  posts.unshift({
    id: a.id,
    slug: a.slug,
    link: heLink,
    title: a.titleHe,
    content: section(a.bodyHe, a.id),
    excerpt: a.excerptHe,
    date: PUBLISHED,
    modified: PUBLISHED,
    featuredMedia: 20668,
    categories: [229, 1],
    tags: [],
  });

  seo.push(seoRecord(heLink, a.metaHe));

  if (!urls.sitemapUrls.includes(heLink)) urls.sitemapUrls.push(heLink);

  enPosts.unshift({
    id: a.id,
    slug: a.enSlug,
    link: enLink,
    title: a.titleEn,
    content: section(a.bodyEn, a.id),
    excerpt: a.excerptEn,
    date: PUBLISHED,
    modified: PUBLISHED,
    featuredMedia: 20668,
    categories: [229, 1],
    tags: [],
    pairedHePath: a.hePath,
  });

  const enSeoRec = seoRecord(enLink, a.metaEn);
  enSeoRec.url = a.enPath;
  enSeo.push(enSeoRec);

  if (!enUrls.sitemapUrls.includes(enLink)) enUrls.sitemapUrls.push(enLink);

  report.addedHe.push(a.hePath);
  report.addedEn.push(a.enPath);
}

fs.writeFileSync(postsPath, JSON.stringify(posts));
fs.writeFileSync(seoPath, JSON.stringify(seo));
fs.writeFileSync(urlsPath, JSON.stringify(urls));
fs.writeFileSync(enPostsPath, JSON.stringify(enPosts, null, 2) + "\n");
fs.writeFileSync(enSeoPath, JSON.stringify(enSeo));
fs.writeFileSync(enUrlsPath, JSON.stringify(enUrls));

injectPostEnIds();
injectRoutePairs();

console.log(JSON.stringify(report, null, 2));
console.log("Next: cd web && node scripts/generate-routable-path-index.mjs && npm run build");