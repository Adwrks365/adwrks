import type { PilotIconName } from "@/components/locations/pilot/PilotIcon";
import { LOCATION_HE } from "../copy-he";
import type { LocationPilotPageContent } from "./location-pilot-types";
import {
  LOCATION_PILOT_SERVICE_CARDS,
  LOCATION_PILOT_VALUE_SHELL,
} from "./location-pilot-shared-he";
import { TEL_AVIV_PILOT_CONTACT, TEL_AVIV_PILOT_FINAL_CTA, TEL_AVIV_PILOT_PROCESS, TEL_AVIV_PILOT_VALUE } from "./tel-aviv-pilot-he";

const WAVE1_IDS = ["karmiel", "haifa", "netanya", "herzliya", "jerusalem", "ramat-gan"] as const;
export type Wave1PilotCityId = (typeof WAVE1_IDS)[number];

const PILOT_HERO_SHARED = {
  subLead:
    "בונים נוכחות דיגיטלית יציבה ומקבלים החלטות שיווקיות המבוססות על נתונים — בהתאמה לתקציב ולמטרות העסק.",
  perkLine: "ליווי אישי | שקיפות מלאה | שירות בכל הארץ | ללא התחייבות ארוכת טווח (לפי תנאי השירות)",
  primaryCta: "קבלו ייעוץ שיווקי",
} as const;

type Wave1PilotLocal = Omit<
  LocationPilotPageContent,
  "value" | "process" | "contact" | "finalCta"
> & {
  id: Wave1PilotCityId;
};

const WAVE1: Record<Wave1PilotCityId, Wave1PilotLocal> = {
  karmiel: {
    id: "karmiel",
    seo: {
      title: LOCATION_HE.karmiel.seoTitle,
      description: LOCATION_HE.karmiel.seoDescription,
    },
    hero: {
      badge: "כרמיאל • גליל",
      h1: "שיווק דיגיטלי בכרמיאל — ליווי לעסקים בגליל ובפריסה ארצית",
      lead:
        "ADWRKS 365 מלווה עסקים בכרמיאל, בגליל ובצפון בפרסום בגוגל, קידום אורגני, רשתות חברתיות ובניית אתרים — עם התאמה לקהל מקומי וללקוחות ארציים, מדידה ברורה ומחירים הוגנים.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בכרמיאל",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בכרמיאל והגליל",
      intro:
        "תעשייה, שירותים מקומיים או מכירה ארצית — בונים מערך מותאם לעונות, לתחרות וליעדים, כדי להביא פניות רלוונטיות מהאזור ומחוצה לו.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: businessItems("כרמיאל", "גליל"),
    },
    localNationwide: {
      label: "כרמיאל והגליל",
      title: "עסק בכרמיאל — לקוחות מקומיים וארציים",
      paragraphs: [
        "עסקים בכרמיאל ובגליל לעיתים משרתים לקוחות בסביבה הקרובה, ולעיתים פועלים בפריסה ארצית. אנו בונים אסטרטגיה לפי אזורי השירות, הקהל והמטרות — בלי להניח שיש סניף פיזי בכל עיר.",
        "באמצעות פרסום ממוקד, קידום אורגני והתאמת מסרים אפשר להגיע ללקוחות רלוונטיים בצפון ובכל הארץ, עם ליווי אונליין מלא.",
      ],
      examples: [
        { title: "שיווק לעסקים מקומיים", text: "חשיפה ופניות בכרמיאל, בגליל ובצפון." },
        { title: "שיווק בפריסה ארצית", text: "מערך שיווק ללקוחות מחוץ לאזור הפעילות." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בכרמיאל והגליל",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בכרמיאל",
    faq: faqFor(LOCATION_HE.karmiel.faq, "כרמיאל"),
    schema: {
      serviceName: "שיווק דיגיטלי בכרמיאל",
      areaServedCity: "כרמיאל",
      includeCountry: true,
    },
    geography: { primaryRegionId: "north" },
  },
  haifa: {
    id: "haifa",
    seo: {
      title: LOCATION_HE.haifa.seoTitle,
      description: LOCATION_HE.haifa.seoDescription,
    },
    hero: {
      badge: "חיפה • מטרופולין חיפה",
      h1: "שיווק דיגיטלי בחיפה — פתרונות לעסקים מקומיים ולחברות ארציות",
      lead:
        "ADWRKS 365 מלווה עסקים בחיפה, במטרופולין ובקריות בפרסום בגוגל, SEO, Meta ובניית אתרים — עם פילוח לקהלים שונים, ליווי אישי ומדידת פניות.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בחיפה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בחיפה והסביבה",
      intro:
        "שירות מקומי, B2B או מסחר — מתאימים ערוצים, דפים ומסרים לפי מי שאתם באמת רוצים להגיע אליו, בחיפה ובפריסה ארצית.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: businessItems("חיפה", "מטרופולין חיפה והקריות"),
    },
    localNationwide: {
      label: "חיפה וסביבה",
      title: "שיווק מקומי בחיפה — עם יכולת להגיע לכל הארץ",
      paragraphs: [
        "בחיפה עסקים רבים פונים ליותר מקהל אחד: שירות בעיר, מכירה למוסדות או פעילות ארצית. אנו מתאימים קמפיינים ותוכן לכל מסלול.",
        "השירות ניתן אונליין — אסטרטגיה, הפעלה, דוחות ושיחות ישירות, בלי תלות בפגישות פיזיות בעיר.",
      ],
      examples: [
        { title: "לקוחות בעיר ובקריות", text: "מיקוד גיאוגרפי ומסרים לשירות מקומי." },
        { title: "לקוחות ארציים", text: "קידום ופרסום לפי אזורי שירות רחבים." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בחיפה",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בחיפה",
    faq: faqFor(LOCATION_HE.haifa.faq, "חיפה"),
    schema: {
      serviceName: "שיווק דיגיטלי בחיפה",
      areaServedCity: "חיפה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "north" },
  },
  netanya: {
    id: "netanya",
    seo: {
      title: LOCATION_HE.netanya.seoTitle,
      description: LOCATION_HE.netanya.seoDescription,
    },
    hero: {
      badge: "נתניה • שרון",
      h1: "שיווק דיגיטלי בנתניה — פתרונות לעסקים מקומיים, שירותים ומסחר",
      lead:
        "ADWRKS 365 מלווה עסקים בנתניה ובשרון בפרסום בגוגל, קידום אורגני, רשתות חברתיות ובניית אתרים — עם התאמה לקהל מקומי, ללקוחות מהמרכז ולפריסה ארצית.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בנתניה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בנתניה והשרון",
      intro:
        "שירותים, מסחר, נדל״ן או אירוח — בונים מערך שמבדיל בין קהל מקומי לקהל רחב יותר, ומודד פניות איכותיות.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: businessItems("נתניה", "שרון והמרכז"),
    },
    localNationwide: {
      label: "נתניה והשרון",
      title: "נתניה — שילוב בין שיווק מקומי לפריסה ארצית",
      paragraphs: [
        "עסקים בנתניה לעיתים משרתים תושבים, נותני שירות באזור או לקוחות בכל הארץ. אנו מתאימים ערוצים ותקציב לפי אזורי הפעילות שלכם.",
        "מודל העבודה האונליין מאפשר ליווי רציף בלי בזבוז זמן בנסיעות — עם שקיפות ומעקב אחרי תוצאות.",
      ],
      examples: [
        { title: "פניות מהשרון", text: "SEO ופרסום ממוקד לחיפושים מקומיים." },
        { title: "הגעה למרכז ולכל הארץ", text: "מסרים וקמפיינים לפי רדיוס שירות." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בנתניה",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בנתניה",
    faq: faqFor(LOCATION_HE.netanya.faq, "נתניה"),
    schema: {
      serviceName: "שיווק דיגיטלי בנתניה",
      areaServedCity: "נתניה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "sharon" },
  },
  herzliya: {
    id: "herzliya",
    seo: {
      title: LOCATION_HE.herzliya.seoTitle,
      description: LOCATION_HE.herzliya.seoDescription,
    },
    hero: {
      badge: "הרצליה • שרון",
      h1: "שיווק דיגיטלי בהרצליה — שיפור איכות הפניות וניהול תקציבי פרסום",
      lead:
        "ADWRKS 365 מלווה חברות, עסקים ונותני שירותים בהרצליה בפרסום בגוגל, SEO, Meta ובניית אתרים — כדי לחזק איכות פניות, לנהל תקציב ביעילות ולצמוח עם מדידה ברורה.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בהרצליה",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בהרצליה",
      intro:
        "טכנולוגיה, שירותים או B2B — בונים מסר חד, דפי המרה ומערך פרסום שמביא לידים רלוונטיים, לא רק חשיפה.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: businessItems("הרצליה", "שרון וגוש דן"),
    },
    localNationwide: {
      label: "הרצליה",
      title: "שיווק מקומי בהרצליה — עם יכולת ארצית",
      paragraphs: [
        "עסקים בהרצליה לעיתים מתחרים מול מותגים מהמרכז ומהשרון. נכון לבחור ערוצים, מסר והצעת ערך שמסבירה במהירות למי אתם פונים.",
        "אנו מספקים ליווי אונליין מלא — אסטרטגיה, הפעלה ואופטימיזציה לפי נתונים, לעסקים מקומיים ולחברות בפריסה ארצית.",
      ],
      examples: [
        { title: "חברות ושירותים", text: "קמפיינים ותוכן ללידים איכותיים ול-B2B." },
        { title: "מסחר ומקומי", text: "נוכחות בגוגל ובמפות לפניות מהאזור." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בהרצליה",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בהרצליה",
    faq: faqFor(LOCATION_HE.herzliya.faq, "הרצליה"),
    schema: {
      serviceName: "שיווק דיגיטלי בהרצליה",
      areaServedCity: "הרצליה",
      includeCountry: true,
    },
    geography: { primaryRegionId: "sharon" },
  },
  jerusalem: {
    id: "jerusalem",
    seo: {
      title: LOCATION_HE.jerusalem.seoTitle,
      description: LOCATION_HE.jerusalem.seoDescription,
    },
    hero: {
      badge: "ירושלים",
      h1: "שיווק דיגיטלי בירושלים — התאמת קהלים, ערוצים ומסרים",
      lead:
        "ADWRKS 365 מלווה עסקים בירושלים בפרסום בגוגל, קידום אורגני, רשתות חברתיות ובניית אתרים — עם התאמה לקהלי יעד, למחזורי החלטה וליעדים העסקיים, בליווי אונליין ומדידה שקופה.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי בירושלים",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים בירושלים",
      intro:
        "שירותים מקומיים, תיירות או ארגונים — בוחרים ערוצים ותוכן שמסביר ערך, בונה אמון ומביא פניות רלוונטיות.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: businessItems("ירושלים", "ירושלים והסביבה"),
    },
    localNationwide: {
      label: "ירושלים",
      title: "ירושלים — שיווק מקומי עם אפשרות להגיע לכל הארץ",
      paragraphs: [
        "עסק בירושלים יכול לשרת לקוחות בעיר, באזור הסביבה או בפריסה ארצית. אנו בונים אסטרטגיה לפי אזורי הפעילות והמטרות — מבלי לייצג סניפים פיזיים.",
        "המבנה מאפשר בהמשך שיוך לאזורי שירות רחבים יותר, לצד עמוד עיר ייעודי עם URL קבוע.",
      ],
      examples: [
        { title: "שיווק לעסקים בעיר", text: "תוכן, SEO ופרסום לכוונת חיפוש מקומית." },
        { title: "שיווק ארצי", text: "מערך פרסום ללקוחות מחוץ לירושלים." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים בירושלים",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים בירושלים",
    faq: faqFor(LOCATION_HE.jerusalem.faq, "ירושלים"),
    schema: {
      serviceName: "שיווק דיגיטלי בירושלים",
      areaServedCity: "ירושלים",
      includeCountry: true,
    },
    geography: { primaryRegionId: "jerusalem-area" },
  },
  "ramat-gan": {
    id: "ramat-gan",
    seo: {
      title: LOCATION_HE["ramat-gan"].seoTitle,
      description: LOCATION_HE["ramat-gan"].seoDescription,
    },
    hero: {
      badge: "רמת גן • גוש דן",
      h1: "שיווק דיגיטלי ברמת גן — לעסקים בגוש דן ובפריסה ארצית",
      lead:
        "ADWRKS 365 מלווה עסקים ברמת גן ובגוש דן בפרסום בגוגל, SEO, Meta ובניית אתרים — לצד חברות ונותני שירותים שרוצים להגיע לקהלים בכל הארץ, עם ליווי אישי ומחירים הוגנים.",
      ...PILOT_HERO_SHARED,
    },
    breadcrumbCurrent: "שיווק דיגיטלי ברמת גן",
    services: {
      label: "שירותים",
      title: "שירותי פרסום וקידום לעסקים ברמת גן ובגוש דן",
      intro:
        "מקומי בגוש דן או מכירה ארצית — מפרידים מסרים, פילוח גיאוגרפי ומדידה כדי להפיק יותר מתקציב הפרסום.",
      cards: [...LOCATION_PILOT_SERVICE_CARDS],
    },
    businessTypes: {
      title: "פתרונות לפי סוגי עסקים",
      items: businessItems("רמת גן", "גוש דן"),
    },
    localNationwide: {
      label: "רמת גן וגוש דן",
      title: "רמת גן — קרוב לתל אביב, עם קהל ומסר משלכם",
      paragraphs: [
        "עסקים ברמת גן לעיתים מתחרים מול מותגים מהמרכז. נכון להתאים ערוצים לרדיוס השירות האמיתי שלכם — מקומי, אזורי או ארצי.",
        "אנו מספקים שירות מקצועי אונליין לכל הארץ, עם תקשורת ישירה וליווי שוטף.",
      ],
      examples: [
        { title: "לקוחות בגוש דן", text: "פרסום ו-SEO לפניות מהאזור הקרוב." },
        { title: "לקוחות בכל הארץ", text: "אסטרטגיה לפריסה ארצית עם מדידה." },
      ],
      editorialImageAlt: "שיווק דיגיטלי לעסקים ברמת גן",
    },
    faqTitle: "שאלות נפוצות — שיווק לעסקים ברמת גן",
    faq: faqFor(LOCATION_HE["ramat-gan"].faq, "רמת גן"),
    schema: {
      serviceName: "שיווק דיגיטלי ברמת גן",
      areaServedCity: "רמת גן",
      includeCountry: true,
    },
    geography: { primaryRegionId: "center" },
  },
};

function businessItems(
  city: string,
  area: string,
): { title: string; text: string; icon: PilotIconName }[] {
  return [
    {
      title: "עסקים מקומיים",
      text: `פניות וחשיפה ב${city} וב${area} — עם פילוח נכון בקמפיינים.`,
      icon: "local",
    },
    {
      title: "חברות ונותני שירותים",
      text: "גיוס לקוחות, B2B ונוכחות מקצועית בדיגיטל.",
      icon: "company",
    },
    {
      title: "חנויות אונליין",
      text: "שיפור פרסום, המרות ומכירות באתר.",
      icon: "store",
    },
    {
      title: "בעלי מקצוע",
      text: "הגעה ללקוחות בזמן חיפוש — ממומן ואורגני.",
      icon: "pro",
    },
    {
      title: "עסקים חדשים",
      text: "תשתית דיגיטלית ראשונית ומדידה מהיום הראשון.",
      icon: "new",
    },
    {
      title: "עסקים קיימים",
      text: "ייעול קמפיינים, קידום האתר ותקציב השיווק.",
      icon: "growth",
    },
  ];
}

function faqFor(items: { q: string; a: string }[], city: string): { q: string; a: string }[] {
  const extra: { q: string; a: string }[] = [
    {
      q: `האם אפשר לקבל שיווק דיגיטלי ללא פגישות במשרד?`,
      a: "כן. אסטרטגיה, הפעלה, דוחות ושיחות — אונליין, לפי הצורך.",
    },
    {
      q: `האם אתם מספקים שירות גם מחוץ ל${city}?`,
      a: "כן — ליווי בפריסה ארצית. הקמפיינים והמסרים מותאמים לאזורי השירות של העסק.",
    },
    {
      q: "מה ההבדל בין קידום אורגני לפרסום ממומן בגוגל?",
      a: "ממומן מביא תנועה מהר יותר בתשלום. אורגני בונה נכס לטווח ארוך — הערוצים משלימים כשמודדים פניות.",
    },
  ];
  const fromCopy = items.filter((item) => !item.q.includes("תקציב") || item.q.length < 80).slice(0, 7);
  return dedupeFaq([...fromCopy, ...extra]).slice(0, 10);
}

function dedupeFaq(items: { q: string; a: string }[]): { q: string; a: string }[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.q)) return false;
    seen.add(item.q);
    return true;
  });
}

export function getWave1PilotPageContent(id: Wave1PilotCityId): LocationPilotPageContent {
  const local = WAVE1[id];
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

export function isWave1PilotCityId(id: string): id is Wave1PilotCityId {
  return (WAVE1_IDS as readonly string[]).includes(id);
}