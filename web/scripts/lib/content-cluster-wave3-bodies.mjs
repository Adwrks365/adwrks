/** Wave 3 article HTML blocks (HE + EN). */

export const HERO_RANK = "https://adwrks.co.il/wp-content/uploads/google-search-console-removebg.webp";
export const HERO_PHRASE = "https://adwrks.co.il/wp-content/uploads/Aeo-search-e1770634863897.webp";

const GSC_ABOUT = "https://search.google.com/search-console/about";
const GSC_PERF = "https://support.google.com/webmasters/answer/7576553";
const GSC_START = "https://support.google.com/webmasters/answer/9128669";

export function buildArticleBodies(helpers) {
  const { hero, h2, h3, prose } = helpers;

  const rankFaqHe = [
    {
      q: "האם בדיקה חינמית מספיקה כדי להחליט על קידום?",
      a: "היא מתאימה לתמונת מצב ראשונית. החלטות תקציב ואסטרטגיה ארוכות טווח צריכות גם נתוני Search Console, תחרות ומטרות עסקיות — ללא הבטחת דירוג.",
    },
    {
      q: "למה אני רואה מיקום שונה במובייל ובמחשב?",
      a: "בגלל התאמה אישית, מיקום גיאוגרפי ולעיתים פריסת דף תוצאות שונה. תעדו שתי דגימות באותו אזור — לא מספר מוחלט.",
    },
    {
      q: "האם הכלי מבטיח הופעה בסקירת AI של גוגל?",
      a: "לא. הוא מדווח על דגימה לפי השאילתות שבחרתם — בלי הבטחת מיקום או ציטוט. על סקירות AI עיינו בתיעוד של Google.",
    },
  ];

  const rankFaqEn = [
    {
      q: "Is a free check enough to decide on SEO?",
      a: "It works for a first baseline. Budget and strategy still need Search Console data, competitive context, and business goals — without promising rankings.",
    },
    {
      q: "Why do I see different positions on mobile vs desktop?",
      a: "Personalization, location, and SERP layout differ. Log samples in the same region, not a single absolute rank.",
    },
    {
      q: "Does the tool guarantee Google AI Overview placement?",
      a: "No. It reports what was detected in the sample for your queries — not guaranteed placement. See Google’s documentation on search features.",
    },
  ];

  const phraseFaqHe = [
    { q: "כמה ביטויים מותר להזין בכלי?", a: "עד שלושה ביטויי גילוי בכל הרצה — דגימה ממוקדת, לא כל רשימת המילים שלכם." },
    {
      q: "האם צריך כלי בתשלום למחקר מילות מפתח?",
      a: "כלים מתקדמים עוזרים בהיקפים, אבל לעיתים מתחילים משיחות עם לקוחות, השלמות חיפוש, Search Console והדוח מהכלי החינמי.",
    },
    { q: "עברית ואנגלית — אותם ביטויים?", a: "לא תמיד; בחרו את השפה והניסוח שהלקוחות שלכם באמת מקלידים." },
  ];

  const phraseFaqEn = [
    { q: "How many phrases can I enter in the tool?", a: "Up to three discovery phrases per run — a focused snapshot, not your full keyword list." },
    {
      q: "Do I need a paid keyword research tool?",
      a: "Paid tools help at scale, but many teams start with customer language, Search Console, Google autocomplete, and the free visibility report.",
    },
    { q: "Are Hebrew and English queries the same?", a: "Often not — use the language and phrasing your customers actually type." },
  ];

  const rankHeBody = [
    hero(HERO_RANK, "בדיקת מיקום בגוגל — Google Search Console ומדדי נראות"),
    prose(
      `<p>רוצים לדעת <strong>איפה האתר מופיע בגוגל</strong> בלי לנחש? במדריך מעשי זה נפריד בין דגימה חיצונית, בדיקה ידנית ונתונים ב-<a href="${GSC_ABOUT}" rel="noopener noreferrer" target="_blank">Google Search Console</a> — המקור הרשמי של גוגל לביצועי חיפוש. אין כאן הבטחת דירוג; המטרה היא תיעוד שקוף של נקודת ההתחלה.</p>`,
    ),
    h2("למה המיקום בגוגל נראה שונה כל פעם?"),
    prose(
      `<p>גוגל מתאימה תוצאות לאזור, למכשיר, להיסטוריית חיפוש ולסוג התוצאה (מפות, קניות, <a href="https://support.google.com/websearch/answer/14962776" rel="noopener noreferrer" target="_blank">סקירות AI</a>). לכן «מיקום 3» אצלכם לא בהכרח מה שלקוח אחר רואה.</p>`,
    ),
    h2("מדריך מעשי: בדיקת מיקומים ב-Google Search Console"),
    prose(
      `<ol>
<li>היכנסו ל-<a href="${GSC_START}" rel="noopener noreferrer" target="_blank">Search Console</a> ובחרו נכס (דומיין או קידומת URL) מאומת.</li>
<li>פתחו את דוח <strong>ביצועים</strong> (<a href="${GSC_PERF}" rel="noopener noreferrer" target="_blank">Performance</a>) — חשיפות, קליקים, CTR ו<strong>מיקום ממוצע</strong> לפי שאילתות.</li>
<li>סננו לפי <strong>שאילתת חיפוש</strong>, <strong>מדינה</strong>, <strong>סוג מכשיר</strong> ו<strong>טווח תאריכים</strong> (למשל 28 הימים האחרונים מול שלושת החודשים הקודמים).</li>
<li>היעזרו בטאבים <em>דפים</em> ו-<em>שאילתות</em> כדי לראות אילו כתובות מקבלות חשיפה — בלי להניח שכל שאילתה מציגה מיקום בודד ברגע נתון.</li>
<li>אם אין עדיין נתונים — ודאו שאין שגיאות אינדוקס בדוח Coverage / עמודים.</li>
</ol>`,
    ),
    h2("מיקום ממוצע ב-Search Console מול דגימה בכלי הנראות"),
    prose(
      `<p><strong>מיקום ממוצע</strong> ב-Search Console הוא ממוצע משוקלל על פני חשיפות רבות וטווח זמן — לא «מקום 5 עכשיו» לביטוי אחד. <strong>כלי בדיקת הנראות</strong> שלנו מריץ <em>דגימה</em> חיצונית לעד שלושה ביטויים שבחרתם: מיקום אורגני (כשזמין), סימנים לסקירת AI ותשובות מודל בדוח. שני המקורות משלימים: אחד מגמתי ורשמי, השני נקודתי וחיצוני.</p>`,
    ),
    h2("השוואת תוצאות לפי ביטוי, מדינה, מכשיר ותקופה"),
    prose(
      `<ul>
<li><strong>ביטוי</strong> — השוו שאילתות דומות בניסוח שונה («תיקון מזגן חיפה» מול «התקנת מזגן בחיפה»).</li>
<li><strong>מדינה/אזור</strong> — ב-Performance בחרו ישראל מול «כל המדינות» אם יש תנועה בחו״ל.</li>
<li><strong>מכשיר</strong> — סננו מובייל מול מחשב; דגימה ידנית ב<a href="/בדיקת-אתר/">כלי הנראות</a> מציינת גם סוג מכשיר כשמתועד בדוח.</li>
<li><strong>תקופה</strong> — אותה שאילתה ב-Search Console: 7 ימים מול 90 ימים כדי לראות מגמה, לא רעש יומי.</li>
</ul>`,
    ),
    h2("השוואה: חיפוש ידני, Search Console וכלי בדיקת הנראות"),
    prose(
      `<table>
<thead><tr><th>שיטה</th><th>מתאים ל</th><th>יתרונות</th><th>מגבלות</th></tr></thead>
<tbody>
<tr><td>חיפוש ידני (גלישה בסתר)</td><td>הצצה חד-פעמית</td><td>מהיר, ללא הגדרה</td><td>התאמה אישית, קשה לתיעוד, לא עקבי</td></tr>
<tr><td>Google Search Console</td><td>מגמות ושאילתות אמיתיות</td><td>נתוני גוגל, סינון מדינה/מכשיר/תקופה</td><td>דורש אימות; מיקום ממוצע — לא צילום SERP בודד</td></tr>
<tr><td>כלי בדיקת הנראות</td><td>דגימה חיצונית + AI</td><td>עד 3 ביטויים, דוח אחד, המלצות</td><td>לא מחליף GSC; לא הבטחת דירוג</td></tr>
</tbody>
</table>`,
    ),
    h2("דוגמה מעשית: מוסך מקומי בקריות"),
    prose(
      `<p>למוסך בקריות בחרו שלושה ביטויי גילוי: «מוסך כרמיאל», «טיפול 10,000 לק״מ קריות», «בדיקת רישוי רכב קריית מוצקין» (דוגמאות בלבד). ב-Search Console סננו שאילתות שמכילות «מוסך» ו«קריות» ובדקו מיקום ממוצע ב-90 יום. במקביל הריצו דגימה בכלי עם אותם ביטויים — לאחר עדכון עמוד שירות. אם מופיעים בעיקר שאילתות מותג, חזרו למאמר <a href="/בחירת-ביטויי-חיפוש-לקידום/">בחירת ביטויי חיפוש</a>. ל<a href="/קידום-אתרים-מדריך-למתחילים/">יסודות SEO</a> ול<a href="/seo/">ליווי מקצועי</a> — כשמוכנים להעמיק.</p>`,
    ),
    h2("איך עובדת בדיקת הנראות באתר — שלב אחר שלב"),
    prose(
      `<p>הזרימה ב<a href="/בדיקת-אתר/">עמוד בדיקת הנראות</a> תואמת למה שמופיע בכלי:</p>
<ol>
<li><strong>מזינים את כתובת האתר</strong> — דומיין או URL מלא; הסריקה הראשונית נפתחת בלי להשאיר פרטי קשר.</li>
<li><strong>מאשרים פרטי עסק וביטויי חיפוש</strong> — מזהים שירותים ואזור, ובוחרים עד שלושה ביטויי גילוי בלי שם המותג.</li>
<li><strong>מקבלים דוח נראות והמלצות</strong> — תוצאות גוגל, AI, נוכחות, תקינות האתר והמלצות; אפשר לקבל עותק במייל או לבקש ייעוץ.</li>
</ol>`,
    ),
    h2("מה הדוח לא מבטיח"),
    prose(
      `<p>הדוח אינו תחליף ל-Search Console, אינו מבטיח דירוג עתידי, ואינו מודד מיקום בפרופיל Google Business או במפות כמדד נפרד. מדובר בדגימה לשיחה פנימית או עם מומחה — ראו גם <a href="/קידום-ממומן-מול-קידום-אורגני/">אורגני מול ממומן</a> ו<a href="/מדריך-קידום-העסק-בגוגל/">קידום העסק בגוגל</a>.</p>`,
    ),
    h2("שאלות נפוצות"),
    ...rankFaqHe.flatMap((item) => [h3(item.q), prose(`<p>${item.a}</p>`)]),
  ].join("\n");

  const rankEnBody = [
    hero(HERO_RANK, "Google ranking checks — Search Console and visibility samples"),
    prose(
      `<p>Need to see <strong>where your site ranks on Google</strong> without guesswork? This guide separates external snapshots, manual checks, and data in <a href="${GSC_ABOUT}" rel="noopener noreferrer" target="_blank">Google Search Console</a> — Google’s official search performance source. No ranking guarantees; the goal is a clear baseline.</p>`,
    ),
    h2("Why rankings look different each time"),
    prose(
      `<p>Google personalizes by location, device, history, and SERP features (Maps, Shopping, <a href="https://support.google.com/websearch/answer/14962776" rel="noopener noreferrer" target="_blank">AI Overviews</a>). «Position 3» for you is not necessarily what another searcher sees.</p>`,
    ),
    h2("Practical guide: positions in Google Search Console"),
    prose(
      `<ol>
<li>Sign in to <a href="${GSC_START}" rel="noopener noreferrer" target="_blank">Search Console</a> and select a verified property.</li>
<li>Open <strong>Performance</strong> (<a href="${GSC_PERF}" rel="noopener noreferrer" target="_blank">Google’s guide</a>) for impressions, clicks, CTR, and <strong>average position</strong> by query.</li>
<li>Filter by <strong>query</strong>, <strong>country</strong>, <strong>device</strong>, and <strong>date range</strong> (e.g. last 28 days vs the previous quarter).</li>
<li>Use the <em>Pages</em> and <em>Queries</em> tabs to see which URLs earn visibility — average position is not a live rank for one moment.</li>
<li>If data is thin, check indexing issues in Google’s coverage reports.</li>
</ol>`,
    ),
    h2("Average position in Search Console vs a visibility-tool snapshot"),
    prose(
      `<p><strong>Average position</strong> in Search Console is weighted across many impressions over time — not «#5 right now» for one phrase. Our <a href="/en/website-check/">visibility check</a> runs an external <em>sample</em> for up to three phrases you choose: organic placement (when available), AI Overview signals, and model answers. Use both: trends from Google, point-in-time context from the tool.</p>`,
    ),
    h2("Compare by query, country, device, and period"),
    prose(
      `<ul>
<li><strong>Query</strong> — compare wording variants customers actually use.</li>
<li><strong>Country</strong> — isolate your primary market vs worldwide traffic.</li>
<li><strong>Device</strong> — mobile vs desktop in Performance; note device context in tool samples when shown.</li>
<li><strong>Period</strong> — 7 vs 90 days for trends, not daily noise.</li>
</ul>`,
    ),
    h2("Comparison: manual search, Search Console, visibility check"),
    prose(
      `<table>
<thead><tr><th>Method</th><th>Best for</th><th>Strengths</th><th>Limits</th></tr></thead>
<tbody>
<tr><td>Manual (private/incognito)</td><td>Quick look</td><td>Fast, no setup</td><td>Personalization, hard to log</td></tr>
<tr><td>Google Search Console</td><td>Trends &amp; real queries</td><td>Google data, filters</td><td>Verification required; average position ≠ single SERP</td></tr>
<tr><td>Visibility check</td><td>External sample + AI</td><td>Three phrases, one report</td><td>Not a GSC replacement; no rank guarantee</td></tr>
</tbody>
</table>`,
    ),
    h2("Worked example: local auto shop"),
    prose(
      `<p>A repair shop might track «auto repair Austin», «oil change near me», and «brake service Austin» (examples only). In Search Console, filter queries containing «repair» and compare 90-day average position. Run the same phrases in the visibility tool after updating a service page. If only brand queries appear, read <a href="/en/choosing-search-phrases-seo/">choosing search phrases</a> and our <a href="/en/seo-guide-for-beginners/">SEO beginner guide</a>.</p>`,
    ),
    h2("How the on-site visibility check works — step by step"),
    prose(
      `<ol>
<li><strong>Enter your website URL</strong> — domain or full address; the first scan starts without contact details.</li>
<li><strong>Confirm business details and search phrases</strong> — services and area, plus up to three discovery phrases without your brand name.</li>
<li><strong>Receive a visibility report and recommendations</strong> — Google, AI, presence, site health, and tips; optional email copy or consultation request.</li>
</ol>`,
    ),
    h2("What the report does not promise"),
    prose(
      `<p>It does not replace Search Console, guarantee future rankings, or report Google Business Profile / Maps ranks separately. See <a href="/en/paid-vs-organic-seo/">paid vs organic</a> and <a href="/en/seo/">professional SEO</a> when you need a full roadmap.</p>`,
    ),
    h2("FAQ"),
    ...rankFaqEn.flatMap((item) => [h3(item.q), prose(`<p>${item.a}</p>`)]),
  ].join("\n");

  const phraseHeBody = [
    hero(HERO_PHRASE, "מחקר מילות מפתח ובחירת ביטויי חיפוש"),
    prose(
      `<p><strong>מחקר מילות מפתח</strong> ו<strong>בחירת ביטויי חיפוש</strong> הם הבסיס לקידום אורגני ולבדיקת נראות. במדריך זה נפריד בין מותג לגילוי, נגדיר כוונות חיפוש, ונראה איך להזין עד שלושה ביטויים ל<a href="/בדיקת-אתר/">כלי בדיקת הנראות</a> — בלי המצאת נפחי חיפוש ובלי הבטחת דירוג. להשלמה: <a href="/איך-לבדוק-מיקום-בגוגל-בחינם/">בדיקת מיקום בגוגל בחינם</a>.</p>`,
    ),
    h2("שירות מול מותג"),
    prose(`<p>שאילתות <strong>ניווט</strong> («שם העסק», «שם + טלפון») בודקות מי שכבר מכיר אתכם. <strong>גילוי</strong> בודק לקוחות חדשים. לדוח החיצוני העדיפו גילוי — לא רק מותג.</p>`),
    h2("כוונות חיפוש: מידע, מסחר, רכישה וניווט"),
    prose(
      `<ul>
<li><strong>מידע (Informational)</strong> — «איך…», «מה ההבדל…»; מתאים למדריכים ו-FAQ.</li>
<li><strong>מסחר (Commercial)</strong> — «השוואת…», «המלצות…»; שלב מחקר לפני פנייה.</li>
<li><strong>רכישה (Transactional)</strong> — «הזמנה», «מחיר», «קרוב אלי»; קרוב להמרה.</li>
<li><strong>ניווט (Navigational)</strong> — חיפוש מותג או אתר ספציפי.</li>
</ul>
<p>Google מפרטת כוונת חיפוש במרכז העזרה ל-<a href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide" rel="noopener noreferrer" target="_blank">SEO למתחילים</a> — התאימו תוכן לכוונה, לא רק למילה.</p>`,
    ),
    h2("דוגמאות לפי סוג עסק"),
    prose(
      `<ul>
<li><strong>עסק מקומי</strong> (מוסך בחיפה) — «מוסך חיפה», «טיפול 15,000 ק״מ חיפה»; קשור גם ל<a href="/פרסום-בגוגל-מפות/">נראות במפות</a>.</li>
<li><strong>נותן שירות בפריסה ארצית</strong> (ייעוץ מס באונליין) — «דוח שנתי לעצמאי», «החזר מס לשכירים» — בלי לכפות שם עיר אם השירות אינו מקומי.</li>
<li><strong>חנות אינטרנטית</strong> — «נעלי ריצה לנשים», «משלוח חינם נעליים»; הימנעו מביטוי רחב «נעליים» בלבד.</li>
</ul>`,
    ),
    h2("ביטויים כלליים מול ביטויים ממוקדים"),
    prose(
      `<table>
<thead><tr><th>כללי (רחב)</th><th>ממוקד (ארוך/ספציפי)</th></tr></thead>
<tbody>
<tr><td>«עורך דין»</td><td>«עורך דין עבודה פיטורים חיפה»</td></tr>
<tr><td>«קידום אתרים»</td><td>«ליווי SEO לחנות WooCommerce»</td></tr>
<tr><td>«שינוע דירה»</td><td>«הובלת דירה 3 חדרים ראשון לציון»</td></tr>
</tbody>
</table>
<p>ביטוי ממוקד לרוב קל יותר לתוכן רלוונטי; ביטוי כללי דורש סמכות חזקה — בלי להבטיח דירוג.</p>`,
    ),
    h2("איפה מוצאים רעיונות למחקר מילות מפתח"),
    prose(
      `<ul>
<li><strong>Search Console</strong> — שאילתות שכבר הביאו חשיפות (<a href="${GSC_PERF}" rel="noopener noreferrer" target="_blank">דוח ביצועים</a>).</li>
<li><strong>השלמות חיפוש בגוגל</strong> — הקלידו תחילת משפט ורשמו ניסוחים טבעיים.</li>
<li><strong>שאלות לקוחות</strong> — מכירות, וואטסאפ, מייל — המקור האמין ביותר לניסוחים בעברית.</li>
</ul>`,
    ),
    h2("שלושה ביטויים לדוח בכלי"),
    prose(
      `<ol>
<li>בחרו זווית: מקומי (רק אם רלוונטי), בעיה, סוג שירות.</li>
<li>הזינו בכלי כתובת אתר ושם עסק — עד שלושה ביטויי גילוי.</li>
<li>שמרו תאריך הדוח או בקשו עותק במייל לצורך השוואה בחודש הבא — לא כהבטחת שיפור.</li>
</ol>`,
    ),
    h2("טעויות נפוצות"),
    prose(
      `<p>העתקת ביטוי ממתחרה גדול, התעלמות מכוונה, או דגש על מותג בלבד. לעומק טכני: <a href="/seo-2026-ai-answers/">SEO 2026 וסקירות AI</a> ו<a href="/קידום-אתרים-מדריך-למתחילים/">מדריך למתחילים</a>. ל<a href="/seo/">ליווי SEO</a> כשצריך מחקר מלא.</p>`,
    ),
    h2("שאלות נפוצות"),
    ...phraseFaqHe.flatMap((item) => [h3(item.q), prose(`<p>${item.a}</p>`)]),
  ].join("\n");

  const phraseEnBody = [
    hero(HERO_PHRASE, "Keyword research and search phrase selection"),
    prose(
      `<p><strong>Keyword research</strong> and <strong>search phrase selection</strong> underpin organic SEO and visibility checks. This guide covers brand vs discovery, search intent, and entering up to three phrases in our <a href="/en/website-check/">visibility check</a> — no invented volumes, no ranking promises. Next: <a href="/en/how-to-check-google-rankings-free/">check Google rankings for free</a>.</p>`,
    ),
    h2("Service vs brand queries"),
    prose(
      `<p><strong>Navigational</strong> queries (your brand name) show whether familiar prospects find you. <strong>Discovery</strong> queries bring new customers. Prioritize discovery phrases in external samples.</p>`,
    ),
    h2("Search intent: informational, commercial, transactional, navigational"),
    prose(
      `<ul>
<li><strong>Informational</strong> — how-to and explainer content.</li>
<li><strong>Commercial investigation</strong> — comparisons and «best» lists.</li>
<li><strong>Transactional</strong> — buy, price, book — close to conversion.</li>
<li><strong>Navigational</strong> — brand or known site.</li>
</ul>
<p>Google’s <a href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide" rel="noopener noreferrer" target="_blank">SEO Starter Guide</a> stresses matching content to intent.</p>`,
    ),
    h2("Examples by business type"),
    prose(
      `<ul>
<li><strong>Local shop</strong> — «plumber in Denver», «water heater repair near me»; ties to <a href="/en/google-maps-advertising/">Maps visibility</a>.</li>
<li><strong>Nationwide online service</strong> — «remote tax filing for freelancers» — no forced city name when geography does not limit the offer.</li>
<li><strong>E-commerce</strong> — «women’s trail running shoes», «free shipping running shoes» — not «shoes» alone.</li>
</ul>`,
    ),
    h2("Broad vs focused phrases"),
    prose(
      `<table>
<thead><tr><th>Broad</th><th>Focused</th></tr></thead>
<tbody>
<tr><td>«lawyer»</td><td>«wrongful termination lawyer Seattle»</td></tr>
<tr><td>«SEO»</td><td>«SEO for Shopify stores»</td></tr>
<tr><td>«moving company»</td><td>«2-bedroom apartment move Brooklyn»</td></tr>
</tbody>
</table>`,
    ),
    h2("Where to find keyword ideas"),
    prose(
      `<ul>
<li><strong>Search Console</strong> — queries that already earned impressions.</li>
<li><strong>Google autocomplete</strong> — type partial phrases customers use.</li>
<li><strong>Customer questions</strong> — sales and support channels.</li>
</ul>`,
    ),
    h2("Three phrases for the tool"),
    prose(
      `<ol>
<li>Pick local (only if relevant), problem-led, and service-type angles.</li>
<li>Enter site URL and business name — up to three discovery phrases.</li>
<li>Keep the report date or request an email copy for month-over-month comparison — not a guaranteed lift.</li>
</ol>`,
    ),
    h2("Common mistakes"),
    prose(
      `<p>Copying a national competitor’s keywords, ignoring intent, or testing brand-only phrases. See <a href="/en/seo-2026-ai-answers/">SEO 2026 &amp; AI Overviews</a> and <a href="/en/seo/">SEO services</a> for deeper work.</p>`,
    ),
    h2("FAQ"),
    ...phraseFaqEn.flatMap((item) => [h3(item.q), prose(`<p>${item.a}</p>`)]),
  ].join("\n");

  return {
    rankFaqHe,
    rankFaqEn,
    phraseFaqHe,
    phraseFaqEn,
    rankHeBody,
    rankEnBody,
    phraseHeBody,
    phraseEnBody,
  };
}