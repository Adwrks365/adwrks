import type { Locale } from "@/i18n/routing";

export type HubHelpCard = {
  title: string;
  text: string;
  serviceHref: string;
  serviceLabel: string;
};

export type HubSeoBlock = { heading: string; paragraphs: string[] };

export type HubFaqItem = { question: string; answer: string };

export type ToolsHubPageContent = {
  catalogTitle: string;
  catalogIntro: string;
  liveToolsBadge: (count: number) => string;
  heroPerks: string[];
  helpTitle: string;
  helpCards: HubHelpCard[];
  seoArticleTitle: string;
  seoBlocks: HubSeoBlock[];
  seoCallout: { title: string; text: string };
  whyTitle: string;
  whySubtitle: string;
  whyCards: { title: string; text: string }[];
  faqTitle: string;
  faq: HubFaqItem[];
  ctaEyebrow: string;
  ctaTitle: string;
  ctaBody: string;
  ctaMicroCopy: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
};

const HE: Omit<ToolsHubPageContent, "liveToolsBadge" | "ctaPrimaryHref" | "ctaSecondaryHref"> = {
  catalogTitle: "בחרו את הכלי שמתאים לעסק שלכם",
  catalogIntro:
    "כלי בדיקה ומחשבונים שיעזרו לכם לנתח את הפעילות הדיגיטלית, לזהות הזדמנויות לשיפור ולתכנן את הצעדים הבאים.",
  heroPerks: ["כלים מקצועיים בחינם", "ללא הרשמה", "תוצאות אונליין", "מידע לקבלת החלטות שיווקיות"],
  helpTitle: "איך כלי הבדיקה שלנו יכולים לעזור לעסק שלכם?",
  helpCards: [
    {
      title: "שיפור הנראות הדיגיטלית",
      text: "בדיקת נראות מציגה איך האתר, גוגל ומודלים רואים את העסק — בסיס להחלטות קידום ותוכן.",
      serviceHref: "/seo/",
      serviceLabel: "שירותי SEO",
    },
    {
      title: "שיפור ביצועי הפרסום",
      text: "מחשבון ROI עוזר להשוות תקציב, CPL והמרות לפני הפעלת קמפיין ב-Google Ads או Meta.",
      serviceHref: "/google-ads/",
      serviceLabel: "שירותי Google Ads",
    },
    {
      title: "שיפור האתר והגדלת פוטנציאל הפניות",
      text: "בדיקת מהירות מדגישה צווארי בוטל בטעינה שמשפיעים על חוויית משתמש ועל סיכוי להמרה.",
      serviceHref: "/website-building/",
      serviceLabel: "בניית אתרים ואחסון",
    },
    {
      title: "קבלת החלטות מבוססות נתונים",
      text: "כלים אלה נותנים נקודת פתיחה מדידה — לצד דוחות מקצועיים כשצריך ליווי ויישום.",
      serviceHref: "/contact-us/",
      serviceLabel: "יצירת קשר לייעוץ",
    },
  ],
  seoArticleTitle: "כלים חינמיים לשיווק דיגיטלי ולבדיקת אתרים",
  seoBlocks: [
    {
      heading: "למה חשוב לבדוק ביצועי אתר?",
      paragraphs: [
        "אתר איטי או לא יציב פוגע בחוויית הגולש ובסיכוי שיבצע פעולה. בדיקת PageSpeed לדף מרכזי נותנת ציון ביצועים ומדדי איכות כשהממשק מחזיר אותם — נקודת התחלה לשיחה עם צוות פיתוח או אחסון.",
        "הכלי בודק URL אחד בכל ריצה, עם מכסה יומית משותפת. התוצאה היא דגימה לרגע הבדיקה, לא הבטחה לדירוג אורגני.",
      ],
    },
    {
      heading: "בדיקות נראות והמצב הדיגיטלי",
      paragraphs: [
        "בדיקת אתר ונראות העסק משלבת סריקת אתר עם אותות בגוגל ובמודלים — כולל מגבלות תקציב ומכסות שמוגדרות במערכת. היא מתאימה כשצריך תמונת מצב רחבה יותר מבדיקת מהירות בלבד.",
        "תוצאות אוטומטיות מסייעות לזהות פערים; פענוח ותכנון עבודה דורשים לעיתים בדיקה מקצועית מעמיקה.",
      ],
    },
    {
      heading: "מחשבונים שיווקיים ותכנון תקציב",
      paragraphs: [
        "מחשבון ROI לפרסום דיגיטלי מסייע להעריך לידים, רווח ו-ROAS לפי תקציב, CPL, אחוז המרה ושווי עסקה — עם אפשרות לערוך את הנתונים שלכם.",
        "מדובר בכלי תכנון בלבד: אין שליחת נתונים לצד שלישי ואין חיזוי מובטח לקמפיין חי.",
      ],
    },
    {
      heading: "בדיקה אוטומטית לעומת בדיקה מקצועית",
      paragraphs: [
        "כלים חינמיים באתר מיועדים לבדיקה עצמית מהירה. בדיקה מקצועית כוללת ניתוח עומק, תיעדוף משימות, יישום בשטח ומעקב לאורך זמן — במיוחד כשמדובר בקמפיינים, תחרות או אתרים מורכבים.",
      ],
    },
    {
      heading: "איך להשתמש בתוצאות",
      paragraphs: [
        "השוו מדדים בין ריצות, שתפו את הצוות או את הסוכנות, וקבעו צעדים ברורים: שיפור טכני, תוכן, נראות או תקציב פרסום. אם התובנות דורשות יישום — אפשר לפנות ל-ADWRKS 365 לייעוץ או לניהול שוטף.",
      ],
    },
  ],
  seoCallout: {
    title: "שקיפות על מגבלות",
    text: "מכסות PageSpeed, מגבלות בדיקת נראות ונתוני AI תלויים בתשתית ובמדיניות הספקים. אנו מציגים מגבלות בכל כלי — בלי להבטיח דירוג, המרות או ROI.",
  },
  whyTitle: "כלים חכמים. החלטות טובות יותר.",
  whySubtitle: "תמונת מצב מהירה לפני החלטות תקציב או ייעוץ.",
  whyCards: [
    { title: "חיסכון בזמן", text: "בדיקה עצמית בדקות במקום לאסוף נתונים ידנית." },
    { title: "תובנות מעשיות", text: "מדדים ברורים שקל להעביר לצוות או לספק." },
    { title: "שיווק חכם יותר", text: "תכנון ושיפור על בסיס נתונים, לא ניחושים." },
  ],
  faqTitle: "שאלות נפוצות",
  faq: [
    {
      question: "האם כלי הבדיקה חינמיים?",
      answer:
        "כן. תשעת הכלים הפעילים במרכז (נראות, מהירות, מחשבונים ובדיקות אתר) זמינים ללא תשלום. חלק מהכלים כפופים למכסות יומיות או למגבלות תשתית המפורטות בכל עמוד.",
    },
    {
      question: "האם נדרשת הרשמה?",
      answer: "לא. אין צורך בפתיחת חשבון או בהשארת פרטים כדי להריץ את הכלים. בדיקת נראות עשויה לבקש פרטי קשר רק אם בוחרים לקבל המשך טיפול או דוח במייל.",
    },
    {
      question: "אילו נתונים אפשר לקבל?",
      answer:
        "בדיקת נראות: אותות אתר, גוגל ו-AI. מהירות: ציון PageSpeed. מחשבונים: ROI, ROAS, CPL, תקציב ועלות אתר — לפי הקלט שלכם. בדיקות אתר: תגי מדידה ומוכנות לפניות (סריקה סטטית, לא דוח מקצועי).",
    },
    {
      question: "האם התוצאות מבטיחות דירוג גבוה בגוגל?",
      answer: "לא. אף כלי באתר לא מבטיח דירוג, המרות או ROI. התוצאות הן עזר לתכנון ולזיהוי מגמות — לא התחייבות לתוצאה עסקית.",
    },
    {
      question: "מה ההבדל בין בדיקה אוטומטית לבדיקה מקצועית?",
      answer:
        "בדיקה אוטומטית מהירה וסטנדרטית. בדיקה מקצועית כוללת ניתוח מותאם, תיעדוף, יישום ומעקב — במיוחד בקמפיינים, תחרות ואתרים גדולים.",
    },
    {
      question: "איך מקבלים עזרה בשיפור התוצאות?",
      answer:
        "ניתן ליצור קשר לייעוץ, או לבחור בשירותי SEO, Google Ads, בניית אתרים ואחסון של ADWRKS 365. הצוות עובד עם הדוחות שהכלים מפיקים כנקודת פתיחה.",
    },
  ],
  ctaEyebrow: "השלב הבא אחרי הדוח",
  ctaTitle: "מדדים חכמים מתחילים בכלי — הצמיחה מתחילה בליווי",
  ctaBody:
    "כלים חינמיים נותנים תמונת מצב. ייעוץ עם ADWRKS 365 הופך תובנות לתוכנית עבודה: נראות, אתר, פרסום והמרות — עם עדיפויות ברורות ומדידה שוטפת.",
  ctaMicroCopy: "שיחה קצרה ללא התחייבות · בעברית · סוכנות שיווק דיגיטלי מאז 2018",
  ctaPrimaryLabel: "לתיאום ייעוץ מקצועי",
  ctaSecondaryLabel: "לבדיקת האתר והנראות",
};

const EN: Omit<ToolsHubPageContent, "liveToolsBadge" | "ctaPrimaryHref" | "ctaSecondaryHref"> = {
  catalogTitle: "Choose the tool that fits your business",
  catalogIntro:
    "Checks and calculators to analyze digital performance, spot improvements, and plan next steps.",
  heroPerks: ["Professional tools, free", "No sign-up", "Online results", "Data for marketing decisions"],
  helpTitle: "How our tools can help your business",
  helpCards: [
    {
      title: "Improve digital visibility",
      text: "The visibility check shows how your site, Google, and models perceive your business — a base for SEO and content calls.",
      serviceHref: "/en/seo/",
      serviceLabel: "SEO services",
    },
    {
      title: "Improve ad performance",
      text: "The ROI calculator compares budget, CPL, and conversion before you launch Google Ads or Meta campaigns.",
      serviceHref: "/en/google-ads/",
      serviceLabel: "Google Ads services",
    },
    {
      title: "Improve the site & lead potential",
      text: "The speed test highlights load bottlenecks that affect UX and conversion on key pages.",
      serviceHref: "/en/website-building/",
      serviceLabel: "Websites & hosting",
    },
    {
      title: "Data-driven decisions",
      text: "These tools give a measurable starting point — alongside professional reporting when you need hands-on support.",
      serviceHref: "/en/contact-us/",
      serviceLabel: "Contact for a consult",
    },
  ],
  seoArticleTitle: "Free tools for digital marketing & website checks",
  seoBlocks: [
    {
      heading: "Why check website performance?",
      paragraphs: [
        "A slow or unstable site hurts UX and actions. PageSpeed on a key URL returns performance scores and quality categories when the API provides them — a starting point with dev or hosting teams.",
        "One URL per run, with a shared daily quota. Results are a snapshot, not an organic ranking guarantee.",
      ],
    },
    {
      heading: "Visibility checks & digital posture",
      paragraphs: [
        "The website & visibility check combines site scanning with Google and model signals — including budget and quota limits built into the system. Use it when you need a broader snapshot than speed alone.",
        "Automated output helps spot gaps; interpretation and roadmaps often need a deeper professional review.",
      ],
    },
    {
      heading: "Marketing calculators & budgets",
      paragraphs: [
        "The ROI calculator estimates leads, profit, and ROAS from budget, CPL, conversion rate, and order value — with editable inputs.",
        "Planning only: no third-party data upload and no guaranteed live campaign outcome.",
      ],
    },
    {
      heading: "Automated vs professional review",
      paragraphs: [
        "Free tools on this hub are for quick self-serve checks. Professional work adds prioritization, implementation, and ongoing tracking — especially for campaigns, competition, or complex sites.",
      ],
    },
    {
      heading: "Using the results",
      paragraphs: [
        "Compare runs over time, share with your team or agency, and define clear next steps: technical fixes, content, visibility, or ad spend. ADWRKS 365 can help implement when you need support.",
      ],
    },
  ],
  seoCallout: {
    title: "Transparent limits",
    text: "PageSpeed quotas, visibility budgets, and AI data depend on infrastructure and providers. Each tool page explains limits — we do not promise rankings, conversions, or ROI.",
  },
  whyTitle: "Smart tools. Better decisions.",
  whySubtitle: "A quick snapshot before budget decisions or agency support.",
  whyCards: [
    { title: "Save time", text: "Self-serve checks in minutes instead of manual research." },
    { title: "Actionable insight", text: "Clear metrics to share with your team or agency." },
    { title: "Smarter marketing", text: "Plan and improve from data — not guesses." },
  ],
  faqTitle: "FAQ",
  faq: [
    {
      question: "Are the tools free?",
      answer:
        "Yes. All nine live hub tools (visibility, speed, calculators, and site checks) are free. Some tools have daily quotas or infrastructure limits described on each page.",
    },
    {
      question: "Do I need to register?",
      answer: "No account is required. The visibility check may ask for contact details only if you choose follow-up or email delivery.",
    },
    {
      question: "What data can I get?",
      answer:
        "Visibility: site, Google, and AI signals. Speed: PageSpeed score when available. Calculators: ROI, ROAS, CPL, budget, and website cost from your inputs. Site checks: tracking tags and lead readiness (static scan, not a professional audit).",
    },
    {
      question: "Do results guarantee Google rankings?",
      answer: "No. No tool on this site guarantees rankings, conversions, or ROI. Outputs support planning — not business outcome promises.",
    },
    {
      question: "Automated check vs professional review?",
      answer:
        "Automated checks are fast and standardized. Professional work adds tailored analysis, prioritization, implementation, and tracking.",
    },
    {
      question: "How can I get help improving results?",
      answer: "Contact us for a consult, or explore ADWRKS SEO, Google Ads, websites, and hosting — using tool output as a starting point.",
    },
  ],
  ctaEyebrow: "What comes after the report",
  ctaTitle: "Smart metrics start with tools — growth starts with guidance",
  ctaBody:
    "Free tools give you a snapshot. ADWRKS consulting turns insight into a plan: visibility, site, ads, and conversions — with clear priorities and ongoing measurement.",
  ctaMicroCopy: "Short intro call · No obligation · Digital marketing agency since 2018",
  ctaPrimaryLabel: "Book a professional consult",
  ctaSecondaryLabel: "Website & visibility check",
};

export function getToolsHubPageContent(locale: Locale): ToolsHubPageContent {
  const base = locale === "en" ? EN : HE;
  return {
    ...base,
    liveToolsBadge: (count) =>
      locale === "en" ? `${count} live tool${count === 1 ? "" : "s"} in this hub` : `${count} כלים פעילים במרכז`,
    ctaPrimaryHref: locale === "en" ? "/en/contact-us/" : "/contact-us/",
    ctaSecondaryHref: locale === "en" ? "/en/website-check/" : "/בדיקת-אתר/",
  };
}