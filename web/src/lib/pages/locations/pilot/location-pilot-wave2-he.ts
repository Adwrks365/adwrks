import type { LocationPilotPageContent } from "./location-pilot-types";
import { WAVE2_PILOT_BUSINESS } from "./location-pilot-wave2-business-he";
import { WAVE2_PILOT_FAQ } from "./location-pilot-wave2-faq-he";
import { buildWave2RegionCityLinks } from "./location-pilot-wave2-region-cities";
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

const WAVE2_IDS = ["north", "krayot", "sharon", "center", "south", "jerusalem-area"] as const;
export type Wave2PilotRegionId = (typeof WAVE2_IDS)[number];

const PILOT_HERO_SHARED = {
  subLead:
    "בונים נוכחות דיגיטלית יציבה ומקבלים החלטות שיווקיות המבוססות על נתונים — בהתאמה לתקציב ולמטרות העסק.",
  perkLine: "ליווי אישי | שקיפות מלאה | שירות בכל הארץ | ללא התחייבות ארוכת טווח (לפי תנאי השירות)",
  primaryCta: "קבלו ייעוץ שיווקי",
} as const;

const REGION_CITIES_SECTION = {
  title: "שירותי שיווק דיגיטלי בערים באזור",
} as const;

type Wave2Local = Omit<
  LocationPilotPageContent,
  "value" | "process" | "contact" | "finalCta" | "regionCities"
> & {
  id: Wave2PilotRegionId;
  regionCitiesIntro: string;
};

const WAVE2: Record<Wave2PilotRegionId, Wave2Local> = {
  north: {
    id: "north",
    pageKind: "region",
    seo: {
      title: "שיווק דיגיטלי בצפון | גליל וצפון | Adwrks 365",
      description:
        "שיווק דיגיטלי לעסקים בצפון ובגליל: Google Ads, SEO, Meta ודפי נחיתה. ליווי מרחוק, פילוח גיאוגרפי ומחירים הוגנים.",
    },
    hero: {
      badge: "צפון • גליל",
      h1: "שיווק דיגיטלי בצפון – ליווי לעסקים בגליל, בעמקים ובפריסה ארצית",
      lead:
        "ADWRKS 365 מלווה עסקים בצפון בפרסום בגוגל, קידום אורגני, רשתות חברתיות ובניית אתרים — עם התאמה לעיר אחת, למספר יישובים או ללקוחות בכל הארץ.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בצפון",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בצפון",
      intro:
        "שיווק דיגיטלי בצפון דורש פילוח גיאוגרפי ברור — מחיפה וכרמיאל ועד פריסה ארצית. בונים מערך שמביא פניות רלוונטיות בלי לבזבז תקציף על אזורים שלא משרתים.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: { title: "פתרונות לפי סוגי עסקים", items: [...WAVE2_PILOT_BUSINESS.north] },
    localNationwide: {
      label: "צפון",
      title: "עסק בצפון — מקומי, אזורי וארצי",
      paragraphs: [
        "בצפון עסקים רבים משרתים יישוב אחד, כמה ערים בגליל או לקוחות בפריסה ארצית. אנחנו מתאימים מסרים, רדיוסים בקמפיינים ותוכן לפי אזורי השירות האמיתיים.",
        "אנחנו משלבים דוגמאות מעשיות מחיפה, כרמיאל, עכו ועפולה — לפי אזורי השירות שלכם — עם מסרים שמתאימים לכל קהל.",
      ],
      examples: [
        { title: "פעילות בכמה יישובים", text: "מודעות ומילות מפתח נפרדות כשמסר השירות שונה בין ערים." },
        { title: "שיווק ארצי מבסיס צפוני", text: "ערוץ ארצי נפרד לצד קמפיין מקומי — עם מדידה לפי מקור." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בצפון ובגליל",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בצפון",
    faq: [...WAVE2_PILOT_FAQ.north],
    schema: { serviceName: "שיווק דיגיטלי בצפון", areaServedRegion: "צפון", includeCountry: true },
    geography: { primaryRegionId: "north" },
    regionCitiesIntro: "ערים בצפון שבהן אנו מלווים עסקים — פרטים מותאמים לפי יישוב:",
  },
  krayot: {
    id: "krayot",
    pageKind: "region",
    seo: {
      title: "שיווק דיגיטלי בקריות | Google Ads & SEO מקומי | Adwrks 365",
      description:
        "שיווק דיגיטלי לעסקים באזור הקריות וסביב חיפה. פילוח בין יישובי הקריות, מדידת פניות וליווי אונליין.",
    },
    hero: {
      badge: "הקריות • מטרופולין חיפה",
      h1: "שיווק דיגיטלי בקריות – פילוח גיאוגרפי סביב חיפה והמטרופולין",
      lead:
        "ADWRKS 365 בונה קמפיינים לעסקים באזור הקריות — עם פילוח בין קריית אתא, מוצקין, ביאליק, ים וחיים, לצד חיבור נכון למטרופולין חיפה.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בקריות",
    services: {
      label: "שירותים",
      title: "פרסום וקידום לעסקים באזור הקריות",
      intro:
        "שיווק דיגיטלי בקריות שומר על תקציף ממוקד — מודעות ו-SEO לפי רדיוס שירות, בלי לערבב את כל הצפון במודעה אחת.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: { title: "פתרונות לפי סוגי עסקים", items: [...WAVE2_PILOT_BUSINESS.krayot] },
    localNationwide: {
      label: "הקריות",
      title: "פילוח מקומי מול גוש חיפה",
      paragraphs: [
        "הקריות מהוות תת-אזור בצפון — עם תחרות צמודה מול חיפה. אנחנו מתאימים גיאוגרפיה, מסרים וערוצים לפי היישוב שבו אתם פועלים ובמרחק ההגעה האמיתי.",
        "אנחנו מתאימים מסרים ופילוח גיאוגרפי גם ליישובי הקריות — אתא, מוצקין, ביאליק, ים וחיים — לפי רדיוס השירות האמיתי שלכם.",
      ],
      examples: [
        { title: "מודעות לפי קריה", text: "הפרדה כשמחיר הקליק או המסר שונים בין יישובים." },
        { title: "חיבור לחיפה", text: "קמפיין נפרד כשהשירות מגיע גם למטרופולין." },
      ],
      editorialImageAlt: "שיווק דיגיטלי באזור הקריות",
    },
    faqTitle: "שאלות נפוצות — שיווק באזור הקריות",
    faq: [...WAVE2_PILOT_FAQ.krayot],
    schema: { serviceName: "שיווק דיגיטלי בקריות", areaServedRegion: "אזור הקריות", includeCountry: true },
    geography: { primaryRegionId: "north", subRegionId: "krayot" },
    regionCitiesIntro: "ערים בצפון ואזור הקריות — מידע לשיווק דיגיטלי בכל יישוב:",
  },
  sharon: {
    id: "sharon",
    pageKind: "region",
    seo: {
      title: "שיווק דיגיטלי בשרון | PPC, SEO, Meta | Adwrks 365",
      description:
        "שיווק דיגיטלי לעסקים בשרון: פרסום בגוגל, קידום אתרים ורשתות חברתיות. פילוח בין ערים, מרכז ופריסה ארצית.",
    },
    hero: {
      badge: "שרון",
      h1: "שיווק דיגיטלי בשרון – הגעה ללקוחות במספר ערים ובפריסה ארצית",
      lead:
        "ADWRKS 365 מלווה עסקים בשרון ב-Google Ads, SEO, Meta ובניית אתרים — עם התאמה לקהל מקומי, הרחבה למרכז ולפעילות ארצית לפי צורך.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בשרון",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בשרון",
      intro:
        "קידום עסקים בשרון דורש הפרדה בין ערים — נתניה, הרצליה, כפר סבא ועוד — ולעיתים גם מסלול ללקוחות מגוש דן.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: { title: "פתרונות לפי סוגי עסקים", items: [...WAVE2_PILOT_BUSINESS.sharon] },
    localNationwide: {
      label: "שרון",
      title: "כמה ערים בשרון — ולפעמים גם המרכז",
      paragraphs: [
        "עסק בשרון יכול לשרת עיר אחת, מספר ערים בחוף או לקוחות ברחבי הארץ. מפרידים תקציף ומסרים כדי שלא תשלמו פעמיים על אותו גולש.",
        "מתאימים קמפיינים לעסקים מקומיים, לחנויות אונליין ולשירותים שפועלים גם מחוץ לשרון.",
      ],
      examples: [
        { title: "מקומי בשרון", text: "מיקוד גיאוגרפי ו-SEO לפי עיר." },
        { title: "הרחבה למרכז", text: "קמפיין נפרד כשיש ביקוש מהמטרופולין." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בשרון",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בשרון",
    faq: [...WAVE2_PILOT_FAQ.sharon],
    schema: { serviceName: "שיווק דיגיטלי בשרון", areaServedRegion: "שרון", includeCountry: true },
    geography: { primaryRegionId: "sharon" },
    regionCitiesIntro: "ערים בשרון — ליווי שיווק דיגיטלי מותאם לכל יישוב:",
  },
  center: {
    id: "center",
    pageKind: "region",
    seo: {
      title: "שיווק דיגיטלי במרכז | גוש דן | Adwrks 365",
      description:
        "חברת פרסום במרכז: Google Ads, SEO ו-Meta לעסקים בגוש דן ובכל הארץ. פילוח לפי ערים ולפי יעדים עסקיים.",
    },
    hero: {
      badge: "מרכז • גוש דן",
      h1: "שיווק דיגיטלי במרכז – קמפיינים לגוש דן ולכל הארץ",
      lead:
        "ADWRKS 365 בונה שיווק דיגיטלי לעסקים במרכז — תל אביב, רמת גן, פתח תקווה וערים נוספות — עם אפשרות להרחיב פעילות מעבר לגוש דן.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי במרכז",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים במרכז",
      intro:
        "שיווק דיגיטלי במרכז מתחיל בפילוח: עיר אחת, מספר ערים בגוש דן או פריסה ארצית — כל מסלול עם מדידה נפרדת.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: { title: "פתרונות לפי סוגי עסקים", items: [...WAVE2_PILOT_BUSINESS.center] },
    localNationwide: {
      label: "מרכז",
      title: "גוש דן — ומעבר לעיר אחת",
      paragraphs: [
        "עסקים במרכז מתחרים על אותם מילות מפתח — לכן חשוב להבדיל בין קמפיינים לפי עיר, סוג לקוח ויעד.",
        "מלווים הרחבה מבוססת מקומית לפריסה ארצית כשהתשתית והמדידה מוכנות.",
      ],
      examples: [
        { title: "כמה ערים בגוש דן", text: "תקציף ומסרים לפי יישוב." },
        { title: "צמיחה ארצית", text: "ערוץ ארצי נוסף כשהעסק בוגר." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים במרכז",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים במרכז",
    faq: [...WAVE2_PILOT_FAQ.center],
    schema: { serviceName: "שיווק דיגיטלי במרכז", areaServedRegion: "מרכז", includeCountry: true },
    geography: { primaryRegionId: "center" },
    regionCitiesIntro: "ערים במרכז וגוש דן — תל אביב, רמת גן ועוד:",
  },
  south: {
    id: "south",
    pageKind: "region",
    seo: {
      title: "שיווק דיגיטלי בדרום | Adwrks 365",
      description:
        "פרסום בגוגל וקידום אתרים לעסקים בדרום. בחירת אזורי פרסום, מניעת בזבוז תקציף וליווי אונליין.",
    },
    hero: {
      badge: "דרום",
      h1: "שיווק דיגיטלי בדרום – פרסום ממוקד לפי אזורי השירות שלכם",
      lead:
        "ADWRKS 365 מלווה עסקים בדרום בפרסום וקידום — בעיר אחת, במספר ערים או בפריסה ארצית — עם התאמת ערוצים ותקציף.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בדרום",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בדרום",
      intro:
        "פרסום בגוגל בדרום עובד טוב כשמגדירים מראש אילו ערים ויישובים בפעילות — ומונעים הצגת מודעות למי שלא באזור השירות.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: { title: "פתרונות לפי סוגי עסקים", items: [...WAVE2_PILOT_BUSINESS.south] },
    localNationwide: {
      label: "דרום",
      title: "עיר אחת או מספר ערים בדרום",
      paragraphs: [
        "בדרום חשוב לבחור אזורי פרסום לפי מרחק וכוונה — ולא להריץ קמפיין רחב מדי מההתחלה.",
        "מתאימים ערוצי שיווק לפי סוג עסק: שירות מקומי, מסחר אונליין או B2B.",
      ],
      examples: [
        { title: "פילוח ערים", text: "מודעות נפרדות לבאר שבע, אשדוד ואשקלון לפי צורך." },
        { title: "שליטה בתקציף", text: "הקפאת אזורים שלא מחזירים פניות." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בדרום",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בדרום",
    faq: [...WAVE2_PILOT_FAQ.south],
    schema: { serviceName: "שיווק דיגיטלי בדרום", areaServedRegion: "דרום", includeCountry: true },
    geography: { primaryRegionId: "south" },
    regionCitiesIntro: "ערים בדרום — פתרונות שיווק מקומיים לכל יישוב:",
  },
  "jerusalem-area": {
    id: "jerusalem-area",
    pageKind: "region",
    seo: {
      title: "שיווק דיגיטלי באזור ירושלים והסביבה | ADWRKS 365",
      description:
        "שירותי שיווק דיגיטלי לעסקים בירושלים והסביבה. פרסום בגוגל, קידום אתרים, רשתות חברתיות ובניית אתרים, עם ליווי אישי ומחירים הוגנים.",
    },
    hero: {
      badge: "ירושלים והסביבה",
      h1: "שיווק דיגיטלי באזור ירושלים והסביבה – פתרונות פרסום וקידום לעסקים",
      lead:
        "ADWRKS 365 מעניקה שירותי שיווק דיגיטלי לעסקים בירושלים והסביבה, באמצעות פרסום ממומן, קידום אורגני, שיווק ברשתות החברתיות ובניית אתרים. אנו מתאימים את הפעילות השיווקית לקהל היעד, לאזורי השירות ולתקציב העסק, עם ליווי אישי ומקצועי.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי באזור ירושלים והסביבה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום באזור ירושלים והסביבה",
      intro:
        "בין אם העסק שלכם פועל בירושלים או מספק שירותים ביישובים נוספים באזור, אנו בונים עבורכם פתרונות שיווק ממוקדים שנועדו להגדיל את החשיפה, להגיע ללקוחות רלוונטיים ולייצר הזדמנויות עסקיות חדשות.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: { title: "פתרונות לפי סוגי עסקים", items: [...WAVE2_PILOT_BUSINESS["jerusalem-area"]] },
    localNationwide: {
      label: "ירושלים והסביבה",
      title: "עיר מרכזית — ואזור שירות רחב",
      paragraphs: [
        "אנחנו מלווים עסקים שפועלים בירושלים וגם ביישובים נוספים באזור — עם מסרים, קמפיינים ומדידה שמתאימים לכל קהל יעד.",
        "ניתן לבנות שיווק ממוקד לבית שמש, מעלה אדומים, מבשרת ציון, ביתר עילית, גבעת זאב ויישובים נוספים לפי אזורי השירות שלכם.",
      ],
      examples: [
        { title: "שיווק בירושלים", text: "מסרים וערוצים לקהל העירוני ולעסקים שפונים לירושלים." },
        { title: "אזור רחב יותר", text: "פילוח קמפיינים לפי יישובים שבפועל נמצאים באזור השירות." },
      ],
      editorialImageAlt: "שיווק דיגיטלי באזור ירושלים והסביבה",
    },
    faqTitle: "שאלות נפוצות — שיווק באזור ירושלים והסביבה",
    faq: [...WAVE2_PILOT_FAQ["jerusalem-area"]],
    schema: {
      serviceName: "שיווק דיגיטלי באזור ירושלים והסביבה",
      areaServedRegion: "ירושלים והסביבה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "jerusalem-area" },
    regionCitiesIntro: "ירושלים והסביבה — שיווק ממוקד בעיר וברדיוס שירות רחב יותר:",
  },
};

export function getWave2PilotPageContent(id: Wave2PilotRegionId): LocationPilotPageContent {
  const local = WAVE2[id];
  const cityLinks = buildWave2RegionCityLinks(id);
  return {
    ...local,
    regionCities: {
      title:
        id === "north"
          ? "שירותי שיווק דיגיטלי בערים ובאזורי הצפון"
          : REGION_CITIES_SECTION.title,
      intro: local.regionCitiesIntro,
      cities: cityLinks,
    },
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

export function isWave2PilotRegionId(id: string): id is Wave2PilotRegionId {
  return (WAVE2_IDS as readonly string[]).includes(id);
}