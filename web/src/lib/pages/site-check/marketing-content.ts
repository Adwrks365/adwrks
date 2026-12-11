import type { Locale } from "@/i18n/routing";

export type SiteCheckFeatureCard = {
  icon: "google" | "ai-overview" | "openai" | "presence" | "authority" | "technical" | "recommend";
  title: string;
  text: string;
};

export type SiteCheckStep = { title: string; text: string };

export type SiteCheckImproveTip = {
  title: string;
  text: string;
  link?: { href: string; label: string };
};

export type SiteCheckMarketing = {
  includes: { title: string; intro: string; cards: SiteCheckFeatureCard[] };
  howItWorks: { title: string; steps: SiteCheckStep[] };
  demo: {
    title: string;
    disclaimer: string;
    organicLine: string;
    aiOverviewLine: string;
    openAiLine: string;
    presenceLine: string;
    healthLine: string;
    recLine: string;
    footerNote: string;
  };
  googleVsAi: {
    title: string;
    blocks: { heading: string; paragraphs: string[] }[];
  };
  audience: { title: string; intro: string; items: string[] };
  improve: { title: string; intro: string; tips: SiteCheckImproveTip[] };
  pageCta: {
    title: string;
    body: string;
    primaryHref: string;
    primaryLabel: string;
    secondaryHref: string;
    secondaryLabel: string;
  };
  faq: readonly { q: string; a: string }[];
  /** For PR / content roadmap — not rendered on the page */
  futureArticleIdeas: string[];
};

const HE_MARKETING: SiteCheckMarketing = {
  includes: {
    title: "מה כוללת בדיקת הנראות של העסק?",
    intro:
      "בדיקה חינמית שמראה לכם איפה לקוחות פוטנציאליים יכולים למצוא אתכם היום — בגוגל, בסקירות AI ובתשובות של מודלים — ואיפה יש הזדמנות לצמוח. זו תמונת מצב ראשונית לפי מיקום וזמן שבחרתם, לא חוזה תוצאות.",
    cards: [
      {
        icon: "google",
        title: "מיקומים אורגניים בגוגל",
        text: "עד שלושה ביטויי חיפוש שתבחרו — רואים אם האתר מופיע בתוצאות החיפוש הרגילות ואיזה מיקום קיבלתם בבדיקה.",
      },
      {
        icon: "ai-overview",
        title: "סקירות AI בגוגל",
        text: "האם הוצגה סקירת AI Overview לאותם ביטויים, והאם האתר צוטט כמקור.",
      },
      {
        icon: "openai",
        title: "נראות בתשובות OpenAI",
        text: "שאלות גילוי של לקוחות ושאלת זיהוי לפי שם העסק — האם העסק הוזכר, הופיע ברשימת אפשרויות, הומלץ או שצוטט האתר.",
      },
      {
        icon: "presence",
        title: "נוכחות העסק באינטרנט",
        text: "אילו פרופילים מקושרים מהאתר, אילו אזכורים מצאנו ברשת כשהבדיקה הצליחה — כדי לדעת אם המותג נראה עקבי מחוץ לאתר.",
      },
      {
        icon: "authority",
        title: "סמכות דומיין וקישורים נכנסים",
        text: "סיכום קישורים ואתרים שמפנים אליכם — כשהמידע זמין. אם אין נתונים, נציין זאת בבירור ולא נציג מספרים מומצאים.",
      },
      {
        icon: "technical",
        title: "תקינות האתר ו-SEO טכני",
        text: "בדיקת דוגמאות עמודים מהאתר: כותרות, תיאורים, מבנה, קישורים ודרכי יצירת קשר — וציון כללי לתקינות האתר.",
      },
      {
        icon: "recommend",
        title: "הזדמנויות והמלצות",
        text: "עד שלוש המלצות מעשיות — היכן לטפל קודם כדי שיותר לקוחות יגלו אתכם בחיפוש.",
      },
    ],
  },
  howItWorks: {
    title: "איך הבדיקה עובדת?",
    steps: [
      {
        title: "מזינים את כתובת האתר",
        text: "הדביקו דומיין או כתובת מלאה. הסריקה הראשונית נפתחת בלי להשאיר פרטים.",
      },
      {
        title: "מאשרים פרטי עסק וביטויי חיפוש",
        text: "מזהים שירותים ואזור, ובוחרים עד שלושה ביטויי גילוי שלקוחות מחפשים — בלי שם העסק.",
      },
      {
        title: "מקבלים דוח נראות והמלצות",
        text: "תוצאות גוגל, AI, נוכחות, תקינות האתר והמלצות — ואפשר לקבל עותק במייל או לבקש ייעוץ.",
      },
    ],
  },
  demo: {
    title: "דוגמה לדוח נראות עסקית",
    disclaimer: "נתונים להמחשה בלבד — לא דירוג חי ולא נתוני לקוח.",
    organicLine: "גוגל אורגני: מקום 4 בביטוי «שירותי ייעוץ בתל אביב» (מדגם נייד).",
    aiOverviewLine: "סקירת AI: הוצגה — האתר לא צוטט בדגימה זו.",
    openAiLine: "OpenAI: העסק הופיע ברשימת אפשרויות בשאלת גילוי — ללא קישור לאתר.",
    presenceLine: "נוכחות: קישור Google Maps מהאתר; מיקום במפות לא נמדד בבדיקה.",
    healthLine: "תקינות אתר: כותרות ויצירת קשר נראים תקינים בדגימה.",
    recLine: "המלצה: לשפר נראות לביטוי נוסף שבו האתר לא הופיע במדגם.",
    footerNote:
      "מעל מריצים בדיקה אמיתית עם האתר והביטויים שלכם — הדוגמה כאן רק להמחשת צורת הדוח.",
  },
  googleVsAi: {
    title: "מה ההבדל בין נראות בגוגל לנראות ב-AI?",
    blocks: [
      {
        heading: "SEO — קידום אורגני בגוגל",
        paragraphs: [
          "SEO הוא עבודה ארוכת טווח על תוכן, מבנה טכני, חוויית משתמש וסמכות, כדי שהאתר יופיע בתוצאות החיפוש הרגילות. הדוח כאן מציג מדגם מיקומים לביטויים שבחרתם — לא הבטחת דירוג.",
        ],
      },
      {
        heading: "AEO — Answer Engine Optimization",
        paragraphs: [
          "AEO מתמקד בהתאמת התוכן והסמכות כך שהעסק יוכל להופיע בתשובות מנועי תשובות (כולל סקירות AI בגוגל ותשובות מודלים). אזכור בשאלה אחת אינו מבטיח הופעה בכל תשובה עתידית.",
        ],
      },
      {
        heading: "GEO — Generative Engine Optimization",
        paragraphs: [
          "GEO הוא המושג הרחב יותר להתאמה למערכות AI גנרטיביות שמצטטות מקורות. בדוח מבדילים בין «העסק הוזכר», «הופיע ברשימת אפשרויות», «הומלץ במפורש» לבין «האתר שימש כמקור מידע».",
        ],
      },
      {
        heading: "למה לבדוק את שני הערוצים?",
        paragraphs: [
          "עסק יכול להיראות חזק בגוגל וחלש בתשובת AI מסוימת, ולהפך. כשבונים תקציב ותוכנית קידום, כדאי לדעת את שני הצדדים — איפה כבר מגיעים לקוחות ואיפה מפספסים הזדמנות.",
        ],
      },
    ],
  },
  audience: {
    title: "למי מתאימה הבדיקה?",
    intro: "מתאימה לבעלי עסקים שרוצים להבין את המצב לפני שהם משקיעים בקידום או בפרסום:",
    items: [
      "עסקים מקומיים ונותני שירותים",
      "חברות, ארגונים ואתרי תדמית",
      "חנויות אינטרנטיות",
      "מי שרוצה לבדוק נראות בגוגל וב-AI לפני ייעוץ מקצועי",
    ],
  },
  improve: {
    title: "איך משפרים את נראות העסק באינטרנט?",
    intro: "הדוח עוזר להחליט לאן להפנות מאמץ ותקציב — בלי להחליף ליווי מקצועי מלא:",
    tips: [
      {
        title: "תוכן שמתאים לכוונת החיפוש",
        text: "עמודי שירות ברורים לפי נושא ואזור עוזרים גם לגוגל וגם למנועי תשובות לצטט אתכם.",
        link: { href: "/seo/", label: "שירותי קידום אורגני" },
      },
      {
        title: "מבנה ותקינות טכנית",
        text: "כותרות, אינדוקס ונתונים מובנים מקלים על סריקה ואמינות. מהירות טעינה נבדקת בנפרד.",
        link: { href: "/כלי-בדיקה/בדיקת-מהירות-אתר/", label: "כלי בדיקת מהירות (PageSpeed)" },
      },
      {
        title: "סמכות ואמינות",
        text: "אזכורים וקישורים איכותיים, E-E-A-T ותוכן מקצועי — בהתאם למה שהאתר תומך.",
        link: { href: "/seo/", label: "SEO וחיזוק סמכות" },
      },
      {
        title: "נוכחות עסקית ברשת",
        text: "פרופילים עקביים ומידע תואם בין האתר לאינדקסים ולמפות.",
        link: { href: "/פרסום-בגוגל-מפות/", label: "Google Business Profile ומפות" },
      },
      {
        title: "AEO / GEO וחיפוש מבוסס AI",
        text: "התאמת מבנה ותוכן לשאלות לקוחות ולמנועי תשובות — בלי הבטחות להופעה.",
        link: { href: "/seo-2026-ai-answers/", label: "מדריך AEO ותשובות AI" },
      },
      {
        title: "מדידה ומעקב",
        text: "חזרה על הבדיקה, מעקב דירוגים ו-Search Console משלימים את התמונה לאורך זמן.",
      },
    ],
  },
  pageCta: {
    title: "רוצים שיותר לקוחות ימצאו את העסק שלכם בגוגל וב-AI?",
    body: "הזמינו שיחת ייעוץ עם צוות ADWRKS 365 וקבלו המלצות לשיפור הנראות הדיגיטלית של העסק.",
    primaryHref: "/contact-us/",
    primaryLabel: "יצירת קשר לייעוץ",
    secondaryHref: "#site-check-url",
    secondaryLabel: "חזרה לבדיקה בחינם",
  },
  faq: [
    {
      q: "האם בדיקת האתר בחינם?",
      a: "כן. אפשר להריץ את הסריקה ואת דוח הנראות ולצפות בתוצאות בלי תשלום ובלי חובה להשאיר פרטים. מכסות שימוש יומיות חלות על הבדיקות האוטומטיות.",
    },
    {
      q: "מה כוללת בדיקת נראות העסק?",
      a: "דגימת עמודים מהאתר, עד שלושה ביטויי חיפוש בגוגל (אורגני + סקירת AI), תשובות OpenAI לשאלות גילוי ולשם העסק, חיפוש נוכחות ציבורית כשזמין, סיכום קישורים כשיש נתונים, ועד שלוש המלצות לשיפור.",
    },
    {
      q: "איך בודקים את מיקום האתר בגוגל?",
      a: "אחרי סריקת האתר, בשלב השני בוחרים ביטויי חיפוש ומיקום (למשל עיר או כל הארץ). הדוח יציג האם האתר הופיע במדגם האורגני שנבדק ומה המיקום — בתנאי שהסריקה הושלמה.",
    },
    {
      q: "איך בודקים אם העסק מופיע ב-ChatGPT?",
      a: "הדוח בודק תשובות דרך OpenAI (לא ממשק ChatGPT של המשתמש). רואים האם העסק הוזכר, הופיע ברשימה, הומלץ או שצוטט האתר — זה מדגם אחד, לא כל השאלות האפשריות.",
    },
    {
      q: "מהן סקירות AI בגוגל?",
      a: "אלו תשובות AI שמופיעות מעל או בתוך תוצאות החיפוש לביטויים שבחרתם. הדוח מציין אם סקירה הוצגה והאם האתר צוטט — לפי המדגם של אותה הרצה.",
    },
    {
      q: "איך משפרים את הסיכוי להופיע בתשובות AI?",
      a: "תוכן ברור לפי שאלות לקוחות, סמכות, מבנה טכני ונוכחות עקבית ברשת — כפי שמפורט במדריכי AEO באתר. אין אפשרות להבטיח הופעה בכל תשובה.",
    },
    {
      q: "מה ההבדל בין SEO, AEO ו-GEO?",
      a: "SEO מתמקד בתוצאות אורגניות בגוגל. AEO בנראות בתשובות וסקירות AI. GEO במושג הרחב להתאמה למנועי AI גנרטיביים. שלושתם משלימים זה את זה.",
    },
    {
      q: "מהי סמכות דומיין?",
      a: "מדד משוער לכמה האתר נתפס כאמין ומקושר מאתרים אחרים. מוצג רק כשיש לנו מידע אמין על הדומיין; אם אין — לא נציג מספר שמייצג אפס.",
    },
    {
      q: "מה הם קישורים נכנסים?",
      a: "קישורים מאתרים אחרים אליכם. כשהנתונים זמינים, הדוח מציג סיכום (למשל דומיינים מקשרים). זה לא רשימת כל הקישורים באינטרנט.",
    },
    {
      q: "האם הבדיקה מתאימה לחנויות אינטרנטיות?",
      a: "כן. הסריקה מזהה גם חנויות ומתאימה ביטויים ועמודים בהתאם. עומק הקטלוג שנסרק מוגבל לדגימה — לא סריקת כל המוצרים.",
    },
    {
      q: "האם אפשר לבדוק אתרים של מתחרים?",
      a: "אפשר להזין כל כתובת שיש לכם הרשאה חוקית לבדוק. אל תשתמשו בכלי להפרת תנאי שימוש או פרטיות.",
    },
    {
      q: "למה התוצאות משתנות בין בדיקות שונות?",
      a: "דירוגים ותשובות AI משתנים לפי מיקום, מכשיר, שפה וזמן. לכן כל דוח הוא תמונת מצב של אותה ריצה — שווה להשוות לאורך זמן ולא לסמוך על בדיקה בודדת.",
    },
    {
      q: "האם צריך לחבר את Google Search Console?",
      a: "לא. הבדיקה עובדת בלי GSC. לניתוח מתמשך מומלץ לחבר Search Console ומעקב דירוגים בנפרד.",
    },
    {
      q: "האם אפשר לבדוק דירוג בגוגל מפות?",
      a: "לא בדיקה זו. אם נמצא קישור לפרופיל Maps מהאתר הוא מוצג כממצא חיובי — מיקום בתוצאות המפות לא נמדד.",
    },
    {
      q: "האם ציון תקינות אתר גבוה מבטיח דירוג גבוה בגוגל?",
      a: "לא. הציון משקף דוגמאות עמודים שבדקנו (כותרות, קישורים, יצירת קשר וכו'). דירוג בגוגל תלוי גם בתחרות, בתוכן ובאמינות העסק ברשת.",
    },
    {
      q: "מה כדאי לעשות לאחר קבלת הדוח?",
      a: "לקרוא את ההמלצות, לחזור על ביטויים חשובים במעקב, ולבקש ייעוץ אם צריך תוכנית קידום מלאה — בלי לבצע שינויים דרמטיים רק על בסיס מדגם אחד.",
    },
  ],
  futureArticleIdeas: [
    "מדריך מעשי: איך לבחור ביטויי חיפוש לבדיקת נראות",
    "אזכור מול המלצה מול ציטוט אתר — איך לקרוא את דוח ה-AI",
    "מתי כדאי Search Console מול מתי מספיק בדיקת האתר החינמית",
    "בדיקת נראות לעסק מקומי לעומת חנות אונליין — מה שונה בדוח",
  ],
};

const EN_MARKETING: SiteCheckMarketing = {
  includes: {
    title: "What does the business visibility check include?",
    intro:
      "A free check that shows where customers might find you today — on Google, in AI Overviews, and in model answers — and where you have room to grow. It is a snapshot for the time and place you choose, not a guarantee of future results.",
    cards: [
      {
        icon: "google",
        title: "Google organic positions",
        text: "Up to three search phrases you choose — whether the site appeared in the organic sample and at which position.",
      },
      {
        icon: "ai-overview",
        title: "Google AI Overviews",
        text: "Whether an AI overview appeared for those phrases and whether your site was cited.",
      },
      {
        icon: "openai",
        title: "Visibility in OpenAI answers",
        text: "Customer-style discovery questions and a brand question — mention, option list, explicit recommendation, or site as a source.",
      },
      {
        icon: "presence",
        title: "Business presence online",
        text: "Profile links from your site, optional public search when available, and verified mentions in the sample.",
      },
      {
        icon: "authority",
        title: "Domain authority and inbound links",
        text: "A summary of sites that link to you — when that information is available. If we cannot load it, we say so clearly instead of showing made-up numbers.",
      },
      {
        icon: "technical",
        title: "Site health and technical SEO",
        text: "A sample of pages from your site: titles, descriptions, structure, links, and contact options — plus an overall site health score.",
      },
      {
        icon: "recommend",
        title: "Opportunities and recommendations",
        text: "Up to three practical next steps — where to focus first so more customers can discover you in search.",
      },
    ],
  },
  howItWorks: {
    title: "How does the check work?",
    steps: [
      {
        title: "Enter your website address",
        text: "Paste a domain or full URL. The first scan starts without leaving your details.",
      },
      {
        title: "Confirm the business and search phrases",
        text: "We infer services and area; you pick up to three discovery phrases customers might search — without your brand name.",
      },
      {
        title: "Get a visibility report and recommendations",
        text: "Google, AI, presence, site health, and next steps — with optional email copy or a consult request.",
      },
    ],
  },
  demo: {
    title: "Sample business visibility report",
    disclaimer: "Illustration only — not live rankings or customer data.",
    organicLine: "Google organic: position 4 for “consulting services in Tel Aviv” (mobile sample).",
    aiOverviewLine: "AI overview: shown — site not cited in this sample.",
    openAiLine: "OpenAI: business listed among options on a discovery question — no link to your site.",
    presenceLine: "Presence: Google Maps link from site; map placement was not measured.",
    healthLine: "Site health: titles and contact paths looked fine in the sample.",
    recLine: "Recommendation: improve visibility for an additional phrase missing from the sample.",
    footerNote:
      "Run the live checker above with your own site and phrases — this example only shows how the report is laid out.",
  },
  googleVsAi: {
    title: "Google visibility vs AI visibility",
    blocks: [
      {
        heading: "SEO — organic Google search",
        paragraphs: [
          "SEO is long-term work on content, technical structure, UX, and authority so your site can rank in classic results. This report shows a sample for your phrases — not a ranking guarantee.",
        ],
      },
      {
        heading: "AEO — Answer Engine Optimization",
        paragraphs: [
          "AEO focuses on content and authority so you can appear in answer engines (including Google AI Overviews and model answers). One mention does not guarantee every future answer.",
        ],
      },
      {
        heading: "GEO — Generative Engine Optimization",
        paragraphs: [
          "GEO is the broader framing for generative systems that cite sources. The report separates mentioned, listed among options, explicitly recommended, and your site used as a source.",
        ],
      },
      {
        heading: "Why check both channels?",
        paragraphs: [
          "You can look strong on Google and weak in a given AI answer, or the opposite. When you plan budget and marketing, both views matter — where you already win customers and where you are missing demand.",
        ],
      },
    ],
  },
  audience: {
    title: "Who is this check for?",
    intro: "Built for business owners who want clarity before spending on SEO or ads:",
    items: [
      "Local businesses and service providers",
      "Companies, organizations, and brochure sites",
      "Online stores",
      "Teams exploring Google and AI visibility before a full SEO plan",
    ],
  },
  improve: {
    title: "How to improve visibility online",
    intro: "Use the report to decide where effort and budget should go — it does not replace hands-on expert support:",
    tips: [
      {
        title: "Content that matches search intent",
        text: "Clear service pages by topic and area help Google and answer engines cite you.",
        link: { href: "/en/seo/", label: "Organic SEO services" },
      },
      {
        title: "Structure and technical health",
        text: "Titles, indexing, and structured data make crawling and trust easier. Page speed is measured separately.",
        link: { href: "/en/tools/website-speed-test/", label: "Website speed tool (PageSpeed)" },
      },
      {
        title: "Authority and trust",
        text: "Quality mentions, E-E-A-T, and expert content — within what your site supports.",
        link: { href: "/en/seo/", label: "SEO and authority" },
      },
      {
        title: "Business presence",
        text: "Consistent profiles and matching details across site, directories, and maps.",
        link: { href: "/en/google-maps-advertising/", label: "Google Business Profile" },
      },
      {
        title: "AEO / GEO and AI search",
        text: "Shape content for customer questions and answer engines — without promising placement.",
        link: { href: "/en/seo-2026-ai-answers/", label: "AEO and AI answers guide" },
      },
      {
        title: "Measurement over time",
        text: "Repeat checks, rank tracking, and Search Console complement the picture.",
      },
    ],
  },
  pageCta: {
    title: "Want more customers to find your business on Google and AI?",
    body: "Book a consult with ADWRKS 365 for tailored visibility recommendations.",
    primaryHref: "/en/contact-us/",
    primaryLabel: "Contact us for a consult",
    secondaryHref: "#site-check-url",
    secondaryLabel: "Back to the free check",
  },
  faq: [
    {
      q: "Is the website check free?",
      a: "Yes. You can run the scan and visibility report and view results with no payment and no obligation to leave details. Daily limits apply to automated checks.",
    },
    {
      q: "What does the business visibility check include?",
      a: "A sample of site pages, up to three Google phrases (organic + AI overview), OpenAI discovery and brand answers, public presence search when available, backlink summary when data exists, and up to three improvement recommendations.",
    },
    {
      q: "How do I check my Google ranking?",
      a: "After the site scan, step two lets you choose phrases and a search area. The report shows whether you appeared in the organic sample and at which position — when the run completes successfully.",
    },
    {
      q: "How do I check if my business appears in ChatGPT?",
      a: "The report checks automated OpenAI answers (not your personal ChatGPT chat). You see mentions, option lists, recommendations, and citations — one snapshot, not every possible question.",
    },
    {
      q: "What are Google AI Overviews?",
      a: "AI-generated summaries that may appear for your chosen phrases. The report states whether an overview ran and whether your site was cited in that sample.",
    },
    {
      q: "How can I improve chances of appearing in AI answers?",
      a: "Clear customer-focused content, authority, technical structure, and consistent presence — see our AEO guides. No tool can guarantee every future answer.",
    },
    {
      q: "What is the difference between SEO, AEO, and GEO?",
      a: "SEO focuses on Google organic results. AEO on answers and AI overviews. GEO on the wider generative search landscape. They work together.",
    },
    {
      q: "What is domain authority?",
      a: "An estimate of how trustworthy and well-linked your site appears. We only show it when we have reliable data; otherwise we do not display a misleading zero.",
    },
    {
      q: "What are inbound links?",
      a: "Links from other websites to yours. When available, the report shows a summary (e.g. referring domains), not the entire web.",
    },
    {
      q: "Is this suitable for online stores?",
      a: "Yes. The scan adapts to stores and phrases accordingly. Catalog depth is sampled — not every product URL.",
    },
    {
      q: "Can I check competitors’ websites?",
      a: "You can enter any URL you are allowed to analyze lawfully. Do not use the tool to violate terms of service or privacy.",
    },
    {
      q: "Why do results change between runs?",
      a: "Rankings and AI answers vary by location, device, language, and time. Each report is one snapshot — track important phrases over time instead of relying on a single run.",
    },
    {
      q: "Do I need Google Search Console?",
      a: "No. The check works without GSC. For ongoing analysis, connect Search Console and rank tracking separately.",
    },
    {
      q: "Can I check Google Maps ranking?",
      a: "Not in this tool. A Maps profile link from your site may appear as a positive finding — map placement is not measured.",
    },
    {
      q: "Does a high site health score guarantee high Google rankings?",
      a: "No. The score reflects a page sample (titles, links, contact, etc.). Organic ranking also depends on competition, content, and authority.",
    },
    {
      q: "What should I do after the report?",
      a: "Read the recommendations, track important phrases over time, and book a consult if you need a full plan — avoid drastic changes from a single sample alone.",
    },
  ],
  futureArticleIdeas: [
    "Practical guide: choosing search phrases for a visibility check",
    "Mention vs recommendation vs citation — reading the AI section",
    "When Search Console matters vs when the free check is enough",
    "Local business vs store visibility checks — what differs in the report",
  ],
};

export function getSiteCheckMarketing(locale: Locale): SiteCheckMarketing {
  return locale === "en" ? EN_MARKETING : HE_MARKETING;
}