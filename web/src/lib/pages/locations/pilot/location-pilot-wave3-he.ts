import { LOCATION_HE } from "../copy-he";
import type { LocationPilotPageContent } from "./location-pilot-types";
import { WAVE3_PILOT_BUSINESS } from "./location-pilot-wave3-business-he";
import { WAVE3_PILOT_FAQ } from "./location-pilot-wave3-faq-he";
import {
  LOCATION_PILOT_SERVICE_CARDS,
  LOCATION_PILOT_VALUE_SHELL,
} from "./location-pilot-shared-he";
import {
  TEL_AVIV_PILOT_CONTACT,
  TEL_AVIV_PILOT_FINAL_CTA,
  TEL_AVIV_PILOT_PROCESS,
  TEL_AVIV_PILOT_VALUE,
} from "./tel-aviv-pilot-he";

export const WAVE3_IDS = [
  "akko",
  "afula",
  "hadera",
  "petah-tikva",
  "rishon-lezion",
  "holon",
  "bat-yam",
  "kfar-saba",
  "raanana",
  "beer-sheva",
  "ashdod",
  "ashkelon",
] as const;

export type Wave3PilotCityId = (typeof WAVE3_IDS)[number];

const PILOT_HERO_SHARED = {
  subLead:
    "בונים נוכחות דיגיטלית יציבה ומקבלים החלטות שיווקיות המבוססות על נתונים — בהתאמה לתקציב ולמטרות העסק.",
  perkLine: "ליווי אישי | שקיפות מלאה | שירות בכל הארץ | ללא התחייבות ארוכת טווח (לפי תנאי השירות)",
  primaryCta: "קבלו ייעוץ שיווקי",
} as const;

type Wave3PilotLocal = Omit<
  LocationPilotPageContent,
  "value" | "process" | "contact" | "finalCta"
> & {
  id: Wave3PilotCityId;
};

const WAVE3: Record<Wave3PilotCityId, Wave3PilotLocal> = {
  akko: {
    id: "akko",
    seo: {
      title: LOCATION_HE.akko.seoTitle,
      description: LOCATION_HE.akko.seoDescription,
    },
    hero: {
      badge: "עכו • צפון",
      h1: "שיווק דיגיטלי בעכו – לידים מתיירות, מסחר ושירות מקומי",
      lead:
        "ADWRKS 365 מלווה עסקים בעכו בפרסום בגוגל, SEO, Meta ובניית אתרים — עם הפרדה בין קהל מבקרים לתושבים, מדידה ברורה וליווי אונליין.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בעכו",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בעכו והסביבה",
      intro:
        "תיירות, מסעדות, מסחר ושירותים לקהילה — בונים מערך שמביא פניות רלוונטיות בלי לערבב מסרים לקהלים שונים.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS.akko],
    },
    localNationwide: {
      label: "עכו והצפון",
      title: "עסק בעכו — מקומי, תיירותי וארצי",
      paragraphs: [
        "בעכו עסקים רבים פונים גם לתושבים וגם למבקרים בעונות שונות. אנחנו מתאימים מסרים, ערוצים ותוכן לפי מי שבאמת אמור להמיר — לא מניחים שכל חיפוש הוא אותו קהל.",
        "כשיש מכירה או שירות מחוץ לעיר, אפשר להוסיף מסלול ארצי נפרד לצד מיקוד מקומי — עם מדידה שמראה איזה מסלול מחזיר.",
      ],
      examples: [
        { title: "שירות לתושב בעכו", text: "SEO, מפות ומודעות לחיפושים מקומיים ולרדיוס שירות." },
        { title: "פניות מתיירות ומבקרים", text: "מודעות ותוכן לעונה — עם מעקב הזמנות ושיחות לפי ערוץ." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בעכו",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בעכו",
    faq: [...WAVE3_PILOT_FAQ.akko],
    schema: {
      serviceName: "שיווק דיגיטלי בעכו",
      areaServedCity: "עכו",
      includeCountry: true,
    },
    geography: { primaryRegionId: "north" },
  },
  afula: {
    id: "afula",
    seo: {
      title: LOCATION_HE.afula.seoTitle,
      description: LOCATION_HE.afula.seoDescription,
    },
    hero: {
      badge: "עפולה • עמק יזרעאל",
      h1: "שיווק דיגיטלי בעפולה – לידים בעמק ומחוצה לו",
      lead:
        "ADWRKS 365 מלווה עסקים בעפולה ובעמק יזרעאל בפרסום בגוגל, קידום אורגני, Meta ובניית אתרים — לקהל מקומי ולמכירה ארצית, בליווי מרחוק.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בעפולה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בעפולה והעמק",
      intro:
        "שירותים, מסחר, בריאות ותעשייה בעמק — מערך שמדבר ללקוח המקומי וגם ללקוח ארצי כשצריך, בלי לבזבז על מילות מפתח של המרכז.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS.afula],
    },
    localNationwide: {
      label: "עפולה והעמק",
      title: "עסק בעמק — שירות מקומי ופריסה רחבה",
      paragraphs: [
        "בעפולה וברחבי עמק יזרעאל הלקוחות לעיתים מחפשים בגוגל לפני שיחה. נכון לבנות נוכחות מקומית חזקה, ורק אז להרחיב לאזורים שבהם העסק באמת פועל.",
        "ליווי אונליין מאפשר תדירות ושקיפות בלי תלות במיקום המשרד — חשוב במיוחד כשהמרכז רחוק מבחינה גיאוגרפית.",
      ],
      examples: [
        { title: "לידים מעפולה והעמק", text: "חיפוש ממומן ו-SEO לביטויים מקומיים עם רדיוס מדויק." },
        { title: "מכירה מחוץ לעמק", text: "קמפיין ארצי נפרד עם דף שמסביר שירות או משלוח." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בעפולה ובעמק יזרעאל",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בעפולה",
    faq: [...WAVE3_PILOT_FAQ.afula],
    schema: {
      serviceName: "שיווק דיגיטלי בעפולה",
      areaServedCity: "עפולה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "north" },
  },
  hadera: {
    id: "hadera",
    seo: {
      title: LOCATION_HE.hadera.seoTitle,
      description: LOCATION_HE.hadera.seoDescription,
    },
    hero: {
      badge: "חדרה • שרון",
      h1: "שיווק דיגיטלי בחדרה – פתרונות לקהל מקומי ולמכירה ארצית",
      lead:
        "ADWRKS 365 מלווה עסקים בחדרה בפרסום בגוגל, SEO, Meta ובניית אתרים — בצומת בין שרון לצפון, עם פילוח נכון ומדידת פניות.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בחדרה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בחדרה",
      intro:
        "תעשייה, מגורים, מסחר וחוף — בונים ערוצים לפי סוג הלקוח שלכם, לא חבילה גנרית אחת לכל החוף והעיר.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS.hadera],
    },
    localNationwide: {
      label: "חדרה",
      title: "חדרה — מקומי מול ארצי",
      paragraphs: [
        "עסק בחדרה יכול לשרת תושבים בעיר, לקוחות לאורך החוף או רכישה ארצית. אנחנו מפרידים מסרים וגיאוגרפיה לפי מה שאתם באמת מוכרים.",
        "התחרות מול נתניה והשרון מחייבת מיקוד — «חדרה» בדפים ובקמפיינים, לא רק כלל «השרון».",
      ],
      examples: [
        { title: "פניות מחדרה והסביבה", text: "SEO מקומי ומודעות לרדיוס שמגיע לנתניה כשצריך." },
        { title: "שיווק ארצי", text: "מסלול נפרד ללקוח מחוץ לאזור — בלי לערבב עם תקציף מקומי." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בחדרה",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בחדרה",
    faq: [...WAVE3_PILOT_FAQ.hadera],
    schema: {
      serviceName: "שיווק דיגיטלי בחדרה",
      areaServedCity: "חדרה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "sharon" },
  },
  "petah-tikva": {
    id: "petah-tikva",
    seo: {
      title: LOCATION_HE["petah-tikva"].seoTitle,
      description: LOCATION_HE["petah-tikva"].seoDescription,
    },
    hero: {
      badge: "פתח תקווה • מרכז",
      h1: "שיווק דיגיטלי בפתח תקווה – פניות ממוקדות בעיר הגדולה",
      lead:
        "ADWRKS 365 מלווה עסקים בפתח תקווה בפרסום בגוגל, קידום אורגני, Meta ובניית אתרים — עם פילוח בין קהלים באותה עיר והתאמה לתחרות מול ערים שכנות.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בפתח תקווה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בפתח תקווה",
      intro:
        "תעשייה, מסחר ושירותים לתושבים — מערך שמביא לידים מהעיר הנכונה, לא מכל גוש דן.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS["petah-tikva"]],
    },
    localNationwide: {
      label: "פתח תקווה",
      title: "פתח תקווה — פילוח פנימי וגוש דן",
      paragraphs: [
        "בעיר גדולה יש לעיתים כמה קהלי יעד: שירות באזור מגורים, B2B באזור תעשייה או מכירה ארצית. אנחנו בונים מסלול נפרד לכל אחד — עם מדידה משותפת.",
        "אפשר להרחיב לראשון לציון, רמת גן והמרכז כשהשירות מגיע — בלי לאבד את המיקוד ב«פתח תקווה» כשזה מה שממיר.",
      ],
      examples: [
        { title: "לידים מפתח תקווה", text: "Maps, SEO ומודעות עם מסר מקומי ורדיוס מדויק." },
        { title: "פעילות ארצית", text: "קמפיין נפרד כשהשירות או המוצר לא מוגבל לעיר." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בפתח תקווה",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בפתח תקווה",
    faq: [...WAVE3_PILOT_FAQ["petah-tikva"]],
    schema: {
      serviceName: "שיווק דיגיטלי בפתח תקווה",
      areaServedCity: "פתח תקווה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "center" },
  },
  "rishon-lezion": {
    id: "rishon-lezion",
    seo: {
      title: LOCATION_HE["rishon-lezion"].seoTitle,
      description: LOCATION_HE["rishon-lezion"].seoDescription,
    },
    hero: {
      badge: "ראשון לציון • מרכז",
      h1: "שיווק דיגיטלי בראשון לציון – נוכחות מקומית בלי תחרות מיותרת על תל אביב",
      lead:
        "ADWRKS 365 מלווה עסקים בראשון לציון בפרסום בגוגל, SEO, Meta ובניית אתרים — כדי להביא פניות איכותיות מהעיר והסביבה, בליווי אונליין.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בראשון לציון",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בראשון לציון",
      intro:
        "מסחר, שירותים ותעשייה קלה — ערוצים שמדגישים ראשון לציון בחיפוש, לא רק שם מותג כללי של המרכז.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS["rishon-lezion"]],
    },
    localNationwide: {
      label: "ראשון לציון",
      title: "ראשון לציון — מקומי חזק, ארצי כשמתאים",
      paragraphs: [
        "גולשים בגוש דן משווים במהירות. מי שמופיע בביטחון על «ראשון לציון» עם דף ותוכן ברורים — לרוב מקבל פניות במחיר סביר יותר ממי שרודף רק אחרי «תל אביב».",
        "כשהעסק מוכן לצמיחה ארצית, שומרים על מסלול מקומי שעובד ומוסיפים ערוץ רחב — לא מחליפים בבת אחת.",
      ],
      examples: [
        { title: "פניות מראשון והסביבה", text: "SEO מקומי, מודעות ברדיוס ומעקב שיחות." },
        { title: "הרחבה לגוש דן", text: "פילוח גיאוגרפי כשהשירות חוצה ערים — עם דוח לפי מקור." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בראשון לציון",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בראשון לציון",
    faq: [...WAVE3_PILOT_FAQ["rishon-lezion"]],
    schema: {
      serviceName: "שיווק דיגיטלי בראשון לציון",
      areaServedCity: "ראשון לציון",
      includeCountry: true,
    },
    geography: { primaryRegionId: "center" },
  },
  holon: {
    id: "holon",
    seo: {
      title: LOCATION_HE.holon.seoTitle,
      description: LOCATION_HE.holon.seoDescription,
    },
    hero: {
      badge: "חולון • גוש דן",
      h1: "שיווק דיגיטלי בחולון – פניות מהעיר, לא מהמרכז הגנרי",
      lead:
        "ADWRKS 365 מלווה עסקים בחולון בפרסום בגוגל, קידום אורגני, Meta ובניית אתרים — עם מיקוד מקומי שמונע בזבוז תקציף על תל אביב.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בחולון",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בחולון",
      intro:
        "שירותים, מסחר ומוסדות — מערך שמציב «חולון» במסר ובמילות מפתח, עם מדידה של שיחות וטפסים.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS.holon],
    },
    localNationwide: {
      label: "חולון",
      title: "חולון מול שכנות גוש דן",
      paragraphs: [
        "בלי מסר מקומי, קל לאבד תקציף לחיפושים של ערים סמוכות. אנחנו מתאימים דפים, מודעות ו-SEO לקהל שמחפש שירות בחולון.",
        "לעסק שמגיע גם לבת ים, ראשון או תל אביב — רדיוס וקמפיינים נפרדים לפי אזור שירות, לא מודעה אחת לכל המטרופולין.",
      ],
      examples: [
        { title: "לידים מחולון", text: "Maps, SEO מקומי ומעקב שיחות ממודעות." },
        { title: "שירות לגוש דן", text: "פילוח גיאוגרפי כשההגעה מגיעה לעוד ערים." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בחולון",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בחולון",
    faq: [...WAVE3_PILOT_FAQ.holon],
    schema: {
      serviceName: "שיווק דיגיטלי בחולון",
      areaServedCity: "חולון",
      includeCountry: true,
    },
    geography: { primaryRegionId: "center" },
  },
  "bat-yam": {
    id: "bat-yam",
    seo: {
      title: LOCATION_HE["bat-yam"].seoTitle,
      description: LOCATION_HE["bat-yam"].seoDescription,
    },
    hero: {
      badge: "בת ים • חוף המרכז",
      h1: "שיווק דיגיטלי בבת ים – לידים מהעיר, מהחוף ומהקהל המקומי",
      lead:
        "ADWRKS 365 מלווה עסקים בבת ים בפרסום בגוגל, SEO, Meta ובניית אתרים — עם התאמה לעונות, למסחר ולשירותים לתושבים.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בבת ים",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בבת ים",
      intro:
        "חוף, מסעדות, נדל״ן ושירותים — ערוצים שנפרדים כשקהל ועונה משתנים, עם מדידה ברורה.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS["bat-yam"]],
    },
    localNationwide: {
      label: "בת ים",
      title: "עיר וחוף — שני קצבים שיווקיים",
      paragraphs: [
        "קיץ וחורף, תיירות פנים ותושבים — לעיתים דורשים מסרים ותקציבים שונים. אנחנו מתזמנים קמפיינים ותוכן לפי מה שרלוונטי לעסק שלכם.",
        "שירות ארצי או מכירה מחוץ לעיר מתבטאים במסלול נפרד, כדי לא לערבב עם פניות מקומיות שהמחיר להן שונה.",
      ],
      examples: [
        { title: "פניות מבת ים", text: "SEO מקומי, מפות ומודעות ל«בת ים + שירות»." },
        { title: "קמפיינים לפי עונה", text: "Meta ו-Search עם תזמון ו-KPI לפני עליית העומס." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בבת ים",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בבת ים",
    faq: [...WAVE3_PILOT_FAQ["bat-yam"]],
    schema: {
      serviceName: "שיווק דיגיטלי בבת ים",
      areaServedCity: "בת ים",
      includeCountry: true,
    },
    geography: { primaryRegionId: "center" },
  },
  "kfar-saba": {
    id: "kfar-saba",
    seo: {
      title: LOCATION_HE["kfar-saba"].seoTitle,
      description: LOCATION_HE["kfar-saba"].seoDescription,
    },
    hero: {
      badge: "כפר סבא • שרון",
      h1: "שיווק דיגיטלי בכפר סבא – לידים מהקהילה המקומית בגוגל",
      lead:
        "ADWRKS 365 מלווה עסקים בכפר סבא בפרסום בגוגל, SEO, Meta ובניית אתרים — עם דגש על Maps, חיפוש מקומי ומעקב פניות.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בכפר סבא",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בכפר סבא",
      intro:
        "קליניקות, שירותים לבית, מסחר ומשרדים — מערך שמתחיל בחיפוש «קרוב אלי» וממשיך לפניות שנמדדות.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS["kfar-saba"]],
    },
    localNationwide: {
      label: "כפר סבא והשרון",
      title: "שירות מקומי מול לקוחות מחוץ לעיר",
      paragraphs: [
        "ברוב השירותים בכפר סבא הליד נולד בגוגל או במפות. נכון לחזק פרופיל, ביקורות ודפים מהירים לפני שמרחיבים תקציף.",
        "לעסק עם לקוחות ברעננה, הרצליה או בארץ — מפרידים קמפיינים לפי אזור, כדי שלא יתערבבו עם פניות מהעיר עצמה.",
      ],
      examples: [
        { title: "שיחות מכפר סבא", text: "SEO מקומי, Maps ומודעות ברדיוס מדויק." },
        { title: "לקוחות בשכונות אחרות", text: "הרחבת גיאוגרפיה רק כשהמענה עומד בקצב." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בכפר סבא",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בכפר סבא",
    faq: [...WAVE3_PILOT_FAQ["kfar-saba"]],
    schema: {
      serviceName: "שיווק דיגיטלי בכפר סבא",
      areaServedCity: "כפר סבא",
      includeCountry: true,
    },
    geography: { primaryRegionId: "sharon" },
  },
  raanana: {
    id: "raanana",
    seo: {
      title: LOCATION_HE.raanana.seoTitle,
      description: LOCATION_HE.raanana.seoDescription,
    },
    hero: {
      badge: "רעננה • שרון",
      h1: "שיווק דיגיטלי ברעננה – לידים איכותיים מקהל תובעני",
      lead:
        "ADWRKS 365 מלווה עסקים ברעננה בפרסום בגוגל, SEO, Meta ובניית אתרים — עם דגש על אמון, מסר ברור ומדידת תוצאה.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי ברעננה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים ברעננה",
      intro:
        "בריאות, חינוך, משרדי מקצוע ו-B2B — מערך שלא מסתמך על רעש, אלא על תוכן ופניות שנסגרות.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS.raanana],
    },
    localNationwide: {
      label: "רעננה",
      title: "אמון מקומי — והרחבה כשהעסק מוכן",
      paragraphs: [
        "ברעננה לעיתים הגולש בוחן מספר ספקים לפני פנייה. דף מהיר, ביקורות והסבר תהליך משפיעים על איכות הליד — לא רק על כמות הקליקים.",
        "שירות ללקוחות מחוץ לעיר או פריסה ארצית אפשריים עם מסלול נפרד, כדי לשמור על מסר מקומי חזק ברעננה.",
      ],
      examples: [
        { title: "פניות מרעננה", text: "חיפוש לכוונה גבוהה, Maps ותוכן מקצועי." },
        { title: "B2B ושירותים פרימיום", text: "מודעות ודפים שמדברים לקהל עסקי — עם מעקב איכות." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים ברעננה",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים ברעננה",
    faq: [...WAVE3_PILOT_FAQ.raanana],
    schema: {
      serviceName: "שיווק דיגיטלי ברעננה",
      areaServedCity: "רעננה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "sharon" },
  },
  "beer-sheva": {
    id: "beer-sheva",
    seo: {
      title: LOCATION_HE["beer-sheva"].seoTitle,
      description: LOCATION_HE["beer-sheva"].seoDescription,
    },
    hero: {
      badge: "באר שבע • הנגב",
      h1: "שיווק דיגיטלי בבאר שבע – לידים מקומיים, הייטק ופריסה ארצית",
      lead:
        "ADWRKS 365 מלווה עסקים בבאר שבע והנגב בפרסום בגוגל, קידום אורגני, Meta ובניית אתרים — עם הפרדה בין קהל מקומי ללקוחות ארציים, בליווי מרחוק.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בבאר שבע",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בבאר שבע",
      intro:
        "שירותים עירוניים, הייטק ומסחר — ערוצים לפי סוג הלקוח, עם מיקוד לנגב כשהשירות מקומי.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS["beer-sheva"]],
    },
    localNationwide: {
      label: "באר שבע והנגב",
      title: "שני עולמות: מקומי והייטק",
      paragraphs: [
        "קליניקה או שירות לתושב דורשים Maps וחיפוש מקומי; חברה טכנולוגית עשויה למכור למרכז או לכל הארץ. לא אותה «חבילה» לשניהם.",
        "ליווי אונליין מאפשר רמת מקצועיות בלי תלות במיקום — רלוונטי במיוחד כשהלקוחות או השותפים פזורים ארצית.",
      ],
      examples: [
        { title: "לידים בנגב", text: "מיקוד גיאוגרפי ו-SEO ליישובים ולרדיוס שירות." },
        { title: "מכירה ארצית", text: "קמפיין נפרד ללקוח שלא מוגבל לבאר שבע." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בבאר שבע",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בבאר שבע",
    faq: [...WAVE3_PILOT_FAQ["beer-sheva"]],
    schema: {
      serviceName: "שיווק דיגיטלי בבאר שבע",
      areaServedCity: "באר שבע",
      includeCountry: true,
    },
    geography: { primaryRegionId: "south" },
  },
  ashdod: {
    id: "ashdod",
    seo: {
      title: LOCATION_HE.ashdod.seoTitle,
      description: LOCATION_HE.ashdod.seoDescription,
    },
    hero: {
      badge: "אשדוד • דרום",
      h1: "שיווק דיגיטלי באשדוד – פרסום וקידום לעסקים בעיר ובפריסה ארצית",
      lead:
        "ADWRKS 365 מלווה עסקים באשדוד בפרסום בגוגל, SEO, Meta ובניית אתרים — מנמל ותעשייה ועד שירותים לתושבים, עם פילוח ומדידה.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי באשדוד",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים באשדוד",
      intro:
        "לוגיסטיקה, מסחר, בריאות ושירותים — מערך שמפריד B2B מ-B2C כשצריך, כדי שהתקציף לא יתפזר.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS.ashdod],
    },
    localNationwide: {
      label: "אשדוד והדרום",
      title: "עיר גדולה בדרום — פילוח נכון",
      paragraphs: [
        "באשדוד עסקים יכולים לשרת לקוחות בשכונה, באזור התעשייה או בכל הארץ. אנחנו מתאימים מסרים וקמפיינים לפי מי שבאמת קונה.",
        "התחרות מול ערים בדרום מחייבת מיקוד ב«אשדוד» ובאזורי השירות שלכם — לא רק מילות מפתח כלליות לכל האזור.",
      ],
      examples: [
        { title: "פניות מאשדוד", text: "SEO מקומי, מפות ומודעות לשירות עירוני." },
        { title: "B2B ומכירה ארצית", text: "מסלול נפרד עם דפים שמדברים ללקוח עסקי או מרחוק." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים באשדוד",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים באשדוד",
    faq: [...WAVE3_PILOT_FAQ.ashdod],
    schema: {
      serviceName: "שיווק דיגיטלי באשדוד",
      areaServedCity: "אשדוד",
      includeCountry: true,
    },
    geography: { primaryRegionId: "south" },
  },
  ashkelon: {
    id: "ashkelon",
    seo: {
      title: LOCATION_HE.ashkelon.seoTitle,
      description: LOCATION_HE.ashkelon.seoDescription,
    },
    hero: {
      badge: "אשקלון • חוף הדרום",
      h1: "שיווק דיגיטלי באשקלון – לידים מהחוף, מהעיר ומהתעשייה",
      lead:
        "ADWRKS 365 מלווה עסקים באשקלון בפרסום בגוגל, קידום אורגני, Meta ובניית אתרים — עם התאמה לעונות ולקווי עסק שונים באותה תשתית מדידה.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי באשקלון",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים באשקלון",
      intro:
        "תיירות פנים, מסחר, תעשייה ושירותים — ערוצים שנבחרים לפי קהל ועונה, לא לפי רשימת שירותים גנרית.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: [...WAVE3_PILOT_BUSINESS.ashkelon],
    },
    localNationwide: {
      label: "אשקלון",
      title: "חוף, עיר ותעשייה",
      paragraphs: [
        "מסעדה על החוף לא תדבר כמו ספק תעשייתי. אנחנו מפרידים מסרים ותקציבים — או דפים — כשיש הבדל מהותי בהצעה.",
        "כשהשירות מגיע מעבר לעיר או למכירה ארצית, בונים מסלול נפרד עם מדידה, בלי לערבב עם פניות מקומיות.",
      ],
      examples: [
        { title: "שירותים באשקלון", text: "Maps, חיפוש מקומי ומעקב שיחות." },
        { title: "עונות וחוף", text: "תזמון קמפיינים ותוכן לפני שיא הביקוש." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים באשקלון",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים באשקלון",
    faq: [...WAVE3_PILOT_FAQ.ashkelon],
    schema: {
      serviceName: "שיווק דיגיטלי באשקלון",
      areaServedCity: "אשקלון",
      includeCountry: true,
    },
    geography: { primaryRegionId: "south" },
  },
};

export function getWave3PilotPageContent(id: Wave3PilotCityId): LocationPilotPageContent {
  const local = WAVE3[id];
  return {
    ...local,
    value: {
      title: LOCATION_PILOT_VALUE_SHELL.title,
      leadParagraph: LOCATION_PILOT_VALUE_SHELL.leadParagraph,
      tagline: LOCATION_PILOT_VALUE_SHELL.tagline,
      pricingHref: LOCATION_PILOT_VALUE_SHELL.pricingHref,
      pricingCta: LOCATION_PILOT_VALUE_SHELL.pricingCta,
      benefitCards: [...TEL_AVIV_PILOT_VALUE.benefitCards],
    },
    process: {
      label: TEL_AVIV_PILOT_PROCESS.label,
      title: TEL_AVIV_PILOT_PROCESS.title,
      steps: [...TEL_AVIV_PILOT_PROCESS.steps],
    },
    contact: {
      title: TEL_AVIV_PILOT_CONTACT.title,
      intro: TEL_AVIV_PILOT_CONTACT.intro,
      submitLabel: TEL_AVIV_PILOT_CONTACT.submitLabel,
    },
    finalCta: {
      title: TEL_AVIV_PILOT_FINAL_CTA.title,
      body: TEL_AVIV_PILOT_FINAL_CTA.body,
    },
  };
}

export function isWave3PilotCityId(id: string): id is Wave3PilotCityId {
  return (WAVE3_IDS as readonly string[]).includes(id);
}