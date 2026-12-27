/** SEO weekly 2026-12-28 — three new HE+EN article bodies (professional guides). */

export const HERO_STORE =
  "https://adwrks.co.il/wp-content/uploads/website-built.webp";
export const HERO_SEO_AI =
  "https://adwrks.co.il/wp-content/uploads/Aeo-search-e1770634863897.webp";
export const HERO_GADS_BUDGET =
  "https://adwrks.co.il/wp-content/uploads/google-budget.webp";

const GSC = "https://search.google.com/search-console/about";

export function buildSeoWeeklyArticleBodies({ h2, h3, prose }) {
  const storeFaqHe = [
    {
      q: "האם יש מחיר אחיד להקמת חנות אינטרנטית?",
      a: "לא. העלות תלויה בהיקף קטלוג, סוג חנות (קטלוג מול רכישה מקוונת), אינטגרציות, עיצוב ותוכן. מחשבון באתר נותן אומדן לאתר תדמית; לחנות מלאה צריך אפיון והצעה — בלי מספר מחייב במדריך.",
    },
    {
      q: "מה ההבדל בין חנות לקטלוג מוצרים?",
      a: "קטלוג מציג מוצרים ומוביל לפנייה. חנות כוללת עגלת קניות, תשלום מקוון וניהול הזמנות — ולכן היקף עבודה ותחזוקה שונים.",
    },
    {
      q: "האם WooCommerce הוא הבחירה היחידה?",
      a: "לא. יש גם פלטפורמות SaaS ופתרונות אחרים. Adwrks בונה לרוב על וורדפרס כשזה מתאים לפרויקט — הבחירה נקבעת באפיון, לא לפני.",
    },
    {
      q: "מה לא כלול בדרך כלל במחיר הקמה?",
      a: "צילום מוצרים, כתיבת תיאורים לכל SKU, תקציב פרסום ממומן, ועמלות סליקה/משלוחים לספקים חיצוניים — אלה שורות נפרדות.",
    },
  ];

  const storeFaqEn = [
    {
      q: "Is there one flat price to launch an online store?",
      a: "No. Cost depends on catalog size, store type (catalog vs full checkout), integrations, design, and content. Our site calculator estimates brochure sites; a full store needs scoping and a quote — no binding price in this guide.",
    },
    {
      q: "Catalog vs full online store?",
      a: "A catalog showcases products and drives inquiries. A store adds cart, online payment, and order management — different build and maintenance scope.",
    },
    {
      q: "Is WooCommerce the only option?",
      a: "No. SaaS and other stacks exist. Adwrks often builds on WordPress when it fits — the choice comes from scoping, not upfront.",
    },
    {
      q: "What is usually excluded from setup quotes?",
      a: "Product photography, copy for every SKU, paid media budget, and payment/shipping provider fees — separate line items.",
    },
  ];

  const seoAiFaqHe = [
    {
      q: "האם AI בגוגל מחליף SEO?",
      a: "לא. SEO אורגני עדיין מביא נראות מתמשכת; סקירות AI ותשובות מסוכמות משנות אילו דפים מוצגים ובאיזה פורמט — לא מבטלים צורך באתר איכותי ומדידה.",
    },
    {
      q: "איך יודעים אם האתר מופיע בדוח Generative AI ב-Search Console?",
      a: "ב-Search Console קיימת לשונית ביצועים לתכונות Generative AI (כשיש נתונים). זה מציג חשיפות וקליקים — לא הבטחה לציטוט במודל.",
    },
    {
      q: "מה כדאי לשפר קודם ל-AI ולגוגל יחד?",
      a: "תשובות ישירות בכותרות ופסקאות ראשונות, עובדות מדויקות, קישורים פנימיים לשירותים רלוונטיים, ומהירות/מובייל — בלי לייצר תוכן גנרי אוטומטי.",
    },
  ];

  const seoAiFaqEn = [
    {
      q: "Does Google AI replace SEO?",
      a: "No. Organic SEO still builds durable visibility; AI Overviews change layout and sources — they don’t remove the need for a strong site and measurement.",
    },
    {
      q: "How do I see Generative AI data in Search Console?",
      a: "Search Console has a Generative AI performance view when data exists. It shows impressions and clicks — not a guarantee of citation in models.",
    },
    {
      q: "What to improve first for both AI and classic search?",
      a: "Direct answers in headings and opening paragraphs, accurate facts, internal links to relevant services, speed and mobile — without auto-generated filler.",
    },
  ];

  const budgetFaqHe = [
    {
      q: "מה ההבדל בין תקציב מדיה לדמי ניהול?",
      a: "תקציב המדיה משולם לגוגל על קליקים וחשיפות. דמי ניהול הם לסוכנות/מנהל על אסטרטגיה, מודעות, מדידה ואופטימיזציה — שני סעיפים נפרדים בדוח.",
    },
    {
      q: "איך מתחילים בלי לבזבז?",
      a: "מגדירים יעד (לידים/שיחות), מחברים מעקב המרות, בוחרים מילות מפתח ממוקדות ותקציב יומי שמאפשר למידה — לא «לשפוך» סכום בלי מדידה.",
    },
    {
      q: "האם 850 ₪ כולל את כל הקמפיין?",
      a: "850 ₪ + מע\"מ הם מחיר פתיחה מאושר לניהול בסיסי (תחום פעילות אחד, ללא תקציב מדיה וללא Shopping) — לפי מחירון השירותים. קמפיינים מורכבים לפי הצעה.",
    },
  ];

  const budgetFaqEn = [
    {
      q: "Media budget vs management fee?",
      a: "Media is paid to Google for clicks and impressions. Management fees cover strategy, ads, measurement, and optimization — two separate budget lines.",
    },
    {
      q: "How to start without waste?",
      a: "Set a lead/call goal, wire conversion tracking, pick focused keywords, and a daily budget that allows learning — not spend without measurement.",
    },
    {
      q: "Does ₪850 cover the whole campaign?",
      a: "₪850 + VAT is the approved starting management fee (one vertical, no media budget, no Shopping) per the services pricing page. Complex campaigns are quoted separately.",
    },
  ];

  const storeHeBody = [
    prose(
      `<p><strong>כמה עולה להקים חנות אינטרנטית ב-2027?</strong> אין מחירון אחיד: העלות נקבעת לפי סוג חנות, מספר מוצרים, עיצוב, סליקה, משלוחים ואינטגרציות. המדריך מסביר אילו שאלות לשאול לפני הצעת מחיר — בלי להמציא טווחים שלא אושרו בארגון.</p>`,
    ),
    h2("תשובה קצרה: מה משפיע על המחיר?"),
    prose(
      `<ul>
<li><strong>סוג אתר מכירות</strong> — קטלוג עם טופס פנייה מול חנות עם עגלה ותשלום.</li>
<li><strong>קטלוג</strong> — כמות מוצרים, וריאציות (מידה/צבע), ייבוא מקובץ.</li>
<li><strong>תשלום ומשלוחים</strong> — אילו ספקים, כמה אמצעי תשלום, חוקי מיסוי/חשבוניות.</li>
<li><strong>עיצוב ותוכן</strong> — תבנית מותאמת מול עיצוב ייחודי; מי כותב תיאורי מוצר.</li>
<li><strong>לאחר ההשקה</strong> — אחסון, תחזוקה, עדכוני אבטחה, שיווק (<a href="/seo/">SEO</a>, <a href="/google-ads/">Google Ads</a>).</li>
</ul>`,
    ),
    h2("לאן לפנות באתר Adwrks לפני הצעת מחיר"),
    prose(
      `<p>לפני בקשת הצעת מחיר, כדאי לעבור בשלושה שלבים משלימים:</p>
<ol>
<li><a href="/כמה-עולה-לבנות-אתר-מחירון-מחשבון/">מחירון ומחשבון</a> — אומדן ראשוני לאתר תדמית; אופציית חנות מפנה להצעה נפרדת.</li>
<li><a href="/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/">מחירון וורדפרס</a> — גורמי עלות לתשתית, תוספים ותחזוקה.</li>
<li><a href="/website-building/#online-store">בניית חנות לעסק</a> — מה בוחנים באפיון (ללא מחיר פתיחה לחנות).</li>
</ol>
<p>לאחר אפיון קצר: <a href="/contact-us/">בקשת הצעת מחיר</a>.</p>`,
    ),
    h3("אחרי העלייה לאוויר"),
    prose(
      `<p>מומלץ לעקוב ב-<a href="${GSC}" rel="noopener noreferrer" target="_blank">Google Search Console</a> אחרי ביקושים לעמודי מוצר וקטגוריות — יחד עם מדידת פניות ומכירות, לא רק חשיפות.</p>`,
    ),
  ];

  const storeEnBody = [
    prose(
      `<p><strong>How much does it cost to launch an online store in 2027?</strong> There is no single price list: cost depends on store type, catalog size, design, payments, shipping, and integrations. This guide lists questions to ask before a quote — without invented ranges.</p>`,
    ),
    h2("Short answer: what drives price?"),
    prose(
      `<ul>
<li><strong>Store type</strong> — catalog with inquiry form vs full cart and checkout.</li>
<li><strong>Catalog</strong> — SKU count, variants, imports.</li>
<li><strong>Payments &amp; shipping</strong> — providers and compliance.</li>
<li><strong>Design &amp; content</strong> — template vs custom; who writes product copy.</li>
<li><strong>After launch</strong> — hosting, maintenance, <a href="/en/digital-marketing/seo/">SEO</a>, <a href="/en/google-ads/">Google Ads</a>.</li>
</ul>`,
    ),
    h2("Where to go on Adwrks before a quote"),
    prose(
      `<ol>
<li><a href="/en/website-building-pricing/">Pricing guide &amp; calculator</a> — brochure estimate; store option needs a separate quote.</li>
<li><a href="/website-building/#online-store">E-commerce service section</a> — scoping checklist.</li>
<li><a href="/en/contact-us/">Contact</a> after a short brief.</li>
</ol>`,
    ),
  ];

  const seoAiHeBody = [
    prose(
      `<p><strong>קידום אורגני בגוגל ובמנועי חיפוש מבוססי AI ב-2027</strong> מתחיל באותו בסיס כמו תמיד: אתר מהיר, תוכן מדויק ומבנה ברור. המדריך הזה מתמקד במה כדאי לעדכן השנה — במיוחד סיכומי AI בתוצאות — ולא חוזר על כל יסודות ה-SEO.</p>`,
    ),
    h2("מה חדש לשים דגש עליו ב-2027"),
    prose(
      `<ul>
<li>פסקאות פתיחה שמסבירות בבירור למי המדריך מתאים (מחיר, שירות, בחירת סוכנות).</li>
<li>עובדות שניתן לבדוק (מחירון מאושר, תהליך שירות) במקום ניסוחים כלליים.</li>
<li>מדידה ב-<a href="${GSC}" rel="noopener noreferrer" target="_blank">Search Console</a>, כולל דוחות Generative AI כשמופיעים נתונים.</li>
<li>קישור ל-<a href="/seo/">שירות SEO</a> ול-<a href="/בדיקת-אתר/">בדיקת נראות</a> כשמחליטים על ליווי.</li>
</ul>`,
    ),
    h2("מאמרים קשורים"),
    prose(
      `<p>יסודות ודוגמאות מ-2026: <a href="/seo-2026-ai-answers/">SEO ותשובות AI ב-2026</a>. מושגים: <a href="/מהו-aeo-האם-יחליף-את-seo/">AEO ו-SEO</a>. מחירון מחייב: <a href="/מחירון-שיווק-דיגיטלי/">מחירון שיווק דיגיטלי</a> (SEO החל מ-2,000 ₪ + מע\"מ לחודש).</p>`,
    ),
  ];

  const seoAiEnBody = [
    prose(
      `<p><strong>Organic SEO in Google and AI-assisted search in 2027</strong> builds on the same fundamentals. This guide focuses on what to refresh this year — especially AI summaries in results — and points to older guides for foundations.</p>`,
    ),
    h2("Focus areas for 2027"),
    prose(
      `<ul>
<li>Clear opening paragraphs on who each guide is for.</li>
<li>Verifiable facts (approved pricing, service scope).</li>
<li><a href="${GSC}" rel="noopener noreferrer" target="_blank">Search Console</a>, including Generative AI when data exists.</li>
<li><a href="/en/digital-marketing/seo/">SEO services</a> when you want managed work.</li>
</ul>`,
    ),
    h2("Related guides"),
    prose(
      `<p><a href="/en/seo-2026-ai-answers/">SEO &amp; AI answers (2026)</a> · <a href="/en/seo-pricing-guide/">SEO pricing guide</a> · approved fees on the <a href="/en/digital-marketing-pricing/">pricing page</a>.</p>`,
    ),
  ];

  const budgetHeBody = [
    prose(
      `<p><strong>כמה תקציב צריך לפרסום בגוגל לעסקים?</strong> אין סכום קסם: התקציב נקבע לפי תחרות על מילות מפתח, גיאוגרפיה, סוג קמפיין ויעד עסקי. המדריך מפריד בין <em>תקציב מדיה</em> (שמשולם לגוגל) לבין <em>ניהול קמפיין</em> — ומציע כלים לתכנון, לא תחזית ROI.</p>`,
    ),
    h2("תשובה קצרה: איך לחשוב על תקציב?"),
    prose(
      `<ol>
<li>הגדירו יעד מדיד (שיחות, טפסים, מכירות) — לא «קליקים» בלבד.</li>
<li>העריכו שווי ליד או עסקה — גם באומדן גס.</li>
<li>התחילו בתקציב יומי שמאפשר נפח בדיקה (לעיתים עשרות שקלים ביום בתחומים תחרותיים — לא המלצה מספרית מחייבת).</li>
<li>הפרידו בדוח בין דמי ניהול לבין הוצאה בגוגל.</li>
</ol>`,
    ),
    h2("כלים ושירותים באתר"),
    prose(
      `<ul>
<li><a href="/כלי-בדיקה/מחשבון-תקציב-פרסום/">מחשבון תקציב פרסום</a> — תכנון, לא הבטחה.</li>
<li><a href="/כמה-עולה-פרסום-בגוגל/">מדריך עלות פרסום בגוגל</a> — גורמי CPC.</li>
<li><a href="/google-ads/">שירות Google Ads</a> — ניהול קמפיינים (מחיר פתיחה 850 ₪ + מע\"מ לניהול בסיסי, ללא מדיה).</li>
<li><a href="/פרסום-בגוגל-אדס-10-שלבים-פשוטים/">10 שלבים להתחלה</a>.</li>
</ul>`,
    ),
    h2("תקציב מדיה מול ניהול קמפיין"),
    prose(
      `<p>מאמר זה עוסק ב<strong>תכנון תקציב המדיה</strong>. עלות הקליק וגורמי CPC — ב<a href="/כמה-עולה-פרסום-בגוגל/">מדריך עלות פרסום בגוגל</a>. ניהול מקצועי — ב<a href="/google-ads/">עמוד השירות</a>.</p>`,
    ),
  ];

  const budgetEnBody = [
    prose(
      `<p><strong>What Google Ads budget does a business need?</strong> There is no magic number: spend depends on keyword competition, geo, campaign type, and business goals. This guide separates <em>media spend</em> (paid to Google) from <em>campaign management</em> — planning tools, not ROI promises.</p>`,
    ),
    h2("Short answer: how to think about budget"),
    prose(
      `<ol>
<li>Define a measurable goal (calls, forms, sales).</li>
<li>Estimate lead or deal value — even roughly.</li>
<li>Start with a daily budget that allows learning.</li>
<li>Report management fees separately from Google spend.</li>
</ol>`,
    ),
    h2("Tools and services on this site"),
    prose(
      `<ul>
<li><a href="/en/tools/advertising-budget-calculator/">Ad budget calculator</a> — planning only.</li>
<li><a href="/en/google-ads/">Google Ads service</a> — campaign management.</li>
<li><a href="/en/google-ads-cost/">Google Ads cost guide</a>.</li>
</ul>`,
    ),
  ];

  return {
    storeFaqHe,
    storeFaqEn,
    seoAiFaqHe,
    seoAiFaqEn,
    budgetFaqHe,
    budgetFaqEn,
    storeHeBody,
    storeEnBody,
    seoAiHeBody,
    seoAiEnBody,
    budgetHeBody,
    budgetEnBody,
  };
}