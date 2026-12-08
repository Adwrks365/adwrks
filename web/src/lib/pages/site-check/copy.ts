import type { SiteCheckAuditMetric } from "@/lib/site-check/types";
import type { Locale } from "@/i18n/routing";
import { getSiteCheckMarketing } from "./marketing-content";
import { SITE_CHECK_EN_PATH, SITE_CHECK_HE_PATH } from "./paths";

export type SiteCheckPillar = {
  title: string;
  text: string;
  icon: "search" | "layout" | "contact";
};

export type SiteCheckCopy = {
  path: string;
  seoTitle: string;
  seoDescription: string;
  badge: string;
  title: string;
  seoFocusTitle: string;
  lead: string;
  urlLabel: string;
  urlPlaceholder: string;
  submit: string;
  runningActive: string;
  immediateNote: string;
  demoLabel: string;
  demoLine: string;
  resultsTitle: string;
  /** Heading for the post-scan action block. */
  resultsNowTitle: string;
  /** Plain-language summary when no priority finding (clear scan). */
  clearBusinessSummary: string;
  recommendedStepLabel: string;
  findingExampleLabel: string;
  findingRelatedLabel: string;
  auditScoreTitle: string;
  auditScoreNote: string;
  unverifiedImages: string;
  auditMetricLabels: Record<SiteCheckAuditMetric["id"], string>;
  whatWeCheckedHeading: string;
  pagesScannedUnit: string;
  scopeHeading: string;
  topicSeoTitle: string;
  topicLinksTitle: string;
  topicImagesTitle: string;
  metricContent: string;
  metricFindings: string;
  metricBroken: string;
  speedCardTitle: string;
  speedUnavailableConfig: string;
  speedUpstreamError: string;
  whyLabel: string;
  impactLabel: string;
  checkedHeading: string;
  pagesFailedLabel: string;
  noFindingsTitle: string;
  positiveHeading: string;
  formTitle: string;
  formTitlePromote: string;
  formTitleClear: string;
  formTitleFailure: string;
  formTitleManualVisibility: string;
  formBodyManualVisibility: string;
  formSubmitManualVisibility: string;
  formBody: string;
  formBodyPromote: string;
  formBodyFindings: string;
  formBodyClear: string;
  pageTypeHeading: string;
  businessInsightsHeading: string;
  visibilityCardTitle: string;
  visibilityCardLead: string;
  visibilityPhraseDiscoveryHint: string;
  visibilityPhraseBrandError: string;
  visibilityQueryLabel1: string;
  visibilityQueryLabel2: string;
  visibilityQueryLabel3: string;
  visibilityQueryOptional: string;
  visibilityCountryLabel: string;
  visibilityCountryIl: string;
  visibilityLanguageLabel: string;
  visibilityLangHe: string;
  visibilityLangEn: string;
  visibilityDeviceLabel: string;
  visibilityDeviceMobile: string;
  visibilityDeviceDesktop: string;
  visibilityButton: string;
  visibilityRunning: string;
  visibilityRunningMain: string;
  visibilityRunningEta: string;
  visibilityRunningSlow: string;
  visibilityManualCheckButton: string;
  visibilityConfirmRecapTitle: string;
  visibilityStep2ScanDone: string;
  visibilityStep2SectionBusiness: string;
  visibilityStep2SectionOfferings: string;
  visibilityStep2SectionSearch: string;
  visibilityStep2SectionPhrases: string;
  visibilitySearchFromHelp: string;
  visibilityPhysicalLocationLabel: string;
  visibilitySearchModeLocal: string;
  visibilitySearchModeCountry: string;
  visibilitySearchModeOtherCity: string;
  visibilityInferenceIncompleteHint: string;
  visibilityGenericNameWarning: string;
  visibilityBusinessActivityLabel: string;
  visibilitySearchFromLabel: string;
  visibilitySearchCountryWide: string;
  visibilityUnsupportedSettlement: string;
  visibilityFieldNeedsConfirmation: string;
  visibilityFieldVerified: string;
  visibilitySettlementCustomPlaceholder: string;
  visibilitySourceLinkLabel: string;
  visibilitySearchLocationLabel: string;
  visibilitySectionGoogle: string;
  visibilitySectionOpenAi: string;
  visibilityDiscoveryTitle: string;
  visibilityDiscoveryExplainer: string;
  visibilityDiscoveryNoneTwo: string;
  visibilitySectionBrandTitle: string;
  visibilityBrandNotVerified: string;
  visibilitySectionProfiles: string;
  visibilityExternalWebIncomplete: string;
  visibilityExternalWebMentionsTitle: string;
  visibilityMapsRankingNotMeasured: string;
  visibilityRecFindingLabel: string;
  visibilityRecActionLabel: string;
  visibilityProfilesFoundTitle: string;
  visibilityAiEvidenceFromAnswer: string;
  visibilitySectionPromote: string;
  visibilityManualRecTitle: string;
  visibilityManualRecAction: string;
  visibilityDemoNote: string;
  visibilityAiUnavailable: string;
  visibilityGoogleUnavailable: string;
  visibilityUnavailable: string;
  visibilityLimit: string;
  visibilityError: string;
  visibilityNeedQuery: string;
  visibilityPartialNote: string;
  visibilityCheckedAt: string;
  visibilityColOrganic: string;
  visibilityColAi: string;
  visibilityConsultBridge: string;
  visibilityProviderCost: string;
  automatedResultsDisclaimer: string;
  professionalExtendedCta: string;
  professionalExtendedCtaButton: string;
  formTitleAfterVisibility: string;
  /** Consult form after a report (not the manual-check or scan-failure variants). */
  formTitleConsult: string;
  formBodyConsult: string;
  formSubmitConsult: string;
  formSubmit: string;
  speedButton: string;
  speedRunning: string;
  speedScoreLabel: string;
  speedLabNote: string;
  speedTipGeneric: string;
  speedNoScore: string;
  speedRetry: string;
  speedUnavailable: string;
  speedLimit: string;
  speedError: string;
  formNote: string;
  callLabel: string;
  nameLabel: string;
  phoneLabel: string;
  success: string;
  errorInvalid: string;
  errorLimit: string;
  errorUnread: string;
  errorDns: string;
  errorTimeout: string;
  errorBlocked: string;
  errorHttp: string;
  errorScanBlocked: string;
  errorNotHtml: string;
  errorEmpty: string;
  errorGeneric: string;
  errorService: string;
  errorRateLimited: string;
  retryScan: string;
  pillarsTitle: string;
  pillars: readonly SiteCheckPillar[];
  faqTitle: string;
  faq: readonly { q: string; a: string }[];
};

const HE: SiteCheckCopy = {
  path: SITE_CHECK_HE_PATH,
  seoTitle: "בדיקת אתר בחינם – SEO, מיקומים בגוגל ונראות ב-AI | ADWRKS",
  seoDescription:
    "בדקו בחינם איך העסק שלכם מופיע בגוגל, בסקירות AI וב-ChatGPT. קבלו דוח מיקומים, תקינות האתר, קישורים והמלצות לשיפור. ללא התחייבות.",
  badge: "בדיקת אתר בחינם · בלי התחייבות",
  title: "בדיקת נראות העסק בגוגל וב-AI – בחינם",
  seoFocusTitle: "בדיקת SEO ומיקום האתר בגוגל וב-AI",
  lead: "הדביקו את כתובת האתר וגלו איפה לקוחות פוטנציאליים יכולים למצוא אתכם היום — בגוגל, בסקירות AI ובתשובות של מודלים — עם המלצות להמשך, בחינם ובלי התחייבות.",
  urlLabel: "כתובת האתר",
  urlPlaceholder: "example.co.il",
  submit: "בדקו את הנראות שלי",
  runningActive: "בודקים את האתר…",
  immediateNote: "תוצאות ראשוניות ללא השארת פרטים",
  demoLabel: "דוגמה לתוצאה",
  demoLine: "עמוד יצירת קשר · מספר הטלפון באתר אינו לחיץ",
  resultsTitle: "תוצאות הבדיקה",
  resultsNowTitle: "מה כדאי לעשות עכשיו?",
  clearBusinessSummary:
    "בבדיקה הראשונית האתר נראה מסודר: לא מצאנו בעיה בולטת שמונעת ממבקר להבין מה אתם מציעים או ליצור איתכם קשר. אפשר להמשיך לקדם את האתר בלי תיקון דחוף.",
  recommendedStepLabel: "הצעד המומלץ",
  findingExampleLabel: "פתיחת הדוגמה",
  findingRelatedLabel: "פתיחת עמוד נוסף",
  auditScoreTitle: "תקינות האתר",
  auditScoreNote: "מדד משני לפי דגימת עמודים שנסרקו. מהירות במובייל ונראות בחיפוש נמדדות בנפרד.",
  unverifiedImages: "בדקנו כתובות של תמונות, אך לא קיבלנו תשובה שמאפשרת לאמת את הטעינה.",
  auditMetricLabels: {
    title: "עמודים עם תגית כותרת ייחודית",
    description: "עמודים עם תיאור ייחודי לתוצאות החיפוש",
    h1: "עמודים עם כותרת ראשית (H1)",
    indexing: "עמודים ללא חסימת אינדוקס מסוג noindex",
    links: "קישורים תקינים מתוך הקישורים שנבדקו",
    images: "תמונות זמינות מתוך התמונות שנבדקו",
    purchase: "מוצרים עם אפשרות רכישה שזוהתה",
    contact: "עמודים מרכזיים עם אפשרות ליצירת קשר",
  },
  whatWeCheckedHeading: "מה נבדק באתר?",
  pagesScannedUnit: "עמודים",
  scopeHeading: "סיכום לפי נושא",
  topicSeoTitle: "כותרות והגדרות חיפוש",
  topicLinksTitle: "קישורים וכפתורי פעולה",
  topicImagesTitle: "תמונות מרכזיות",
  metricContent: "עמודי תוכן שנבדקו",
  metricFindings: "ממצאים חשובים",
  metricBroken: "קישורים שבורים שאומתו",
  speedCardTitle: "מהירות במובייל",
  speedUnavailableConfig: "בדיקת המהירות לא זמינה כרגע. אפשר לנסות שוב מאוחר יותר.",
  speedUpstreamError: "ממשק PageSpeed לא החזיר תוצאה כרגע. נסו שוב מאוחר יותר.",
  whyLabel: "למה זה חשוב",
  impactLabel: "מה זה אומר למבקרים",
  checkedHeading: "עמודים שנבדקו",
  pagesFailedLabel: "עמודים שלא נטענו",
  noFindingsTitle: "בבדיקות שביצענו לא נמצא ממצא בולט",
  positiveHeading: "מה בדקנו ונראה תקין",
  formTitle: "רוצים לדעת מה כדאי לקדם קודם?",
  formTitlePromote: "רוצים לדעת מה כדאי לקדם קודם?",
  formTitleClear: "רוצים לדעת מה כדאי לקדם קודם?",
  formTitleFailure: "נחזור אליכם אחרי בדיקה ידנית",
  formTitleManualVisibility: "רוצים שנבדוק את הנראות שלכם ידנית?",
  formBodyManualVisibility:
    "השאירו שם וטלפון. כתובת האתר והביטויים שבחרתם יצורפו לבקשה, ונחזור אליכם לגבי הבדיקה.",
  formSubmitManualVisibility: "שלחו בקשה לבדיקה ידנית",
  formBody: "",
  formBodyPromote:
    "בשיחה נעבור על מה שמצאנו ונציע צעד ראשון לפי השירות או המוצר שהכי חשוב לכם לקדם.",
  formBodyFindings: "בשיחה נסביר איך לטפל בממצאים שמופיעים בדוח ונעזור לבחור אילו עמודים כדאי לשפר לפי יעדי העסק.",
  formBodyClear:
    "נעבור על דוח הנראות והממצאים מהסריקה, ונעזור לתעדף צעדים לפי השירותים והביטויים שחשובים לכם.",
  pageTypeHeading: "סיכום לפי סוגי עמודים",
  businessInsightsHeading: "ממצאים נוספים",
  visibilityCardTitle: "שלב 2 — בדיקת נראות בגוגל וב־AI",
  visibilityCardLead:
    "סיימנו לסרוק את האתר שלכם. תוצאות הבדיקה הראשונית מופיעות בהמשך העמוד.\n\nעכשיו נבדוק כיצד לקוחות פוטנציאליים מוצאים את העסק שלכם בגוגל ובתשובות AI. ודאו שהפרטים נכונים ובחרו עד שלושה ביטויי חיפוש רלוונטיים.",
  visibilityPhraseDiscoveryHint:
    "בחרו ביטויים שלקוחות עשויים לחפש כשהם עדיין לא מכירים את העסק שלכם. אין לכלול את שם העסק בביטויים.",
  visibilityPhraseBrandError:
    "הביטוי כולל את שם העסק או הדומיין. ערכו לביטוי גילוי שלקוחות מקלידים לפני שהם מכירים את העסק.",
  visibilityQueryLabel1: "ביטוי 1",
  visibilityQueryLabel2: "ביטוי 2",
  visibilityQueryLabel3: "ביטוי 3 (אופציונלי)",
  visibilityQueryOptional: "אפשר להוסיף ביטוי שלישי",
  visibilityCountryLabel: "מדינה",
  visibilityCountryIl: "ישראל",
  visibilityLanguageLabel: "שפת חיפוש",
  visibilityLangHe: "עברית",
  visibilityLangEn: "אנגלית",
  visibilityDeviceLabel: "מכשיר",
  visibilityDeviceMobile: "מובייל",
  visibilityDeviceDesktop: "שולחן עבודה",
  visibilityButton: "בדקו את הביטויים האלה",
  visibilityRunning: "בודקים נראות…",
  visibilityRunningMain: "בודקים איפה העסק מופיע בגוגל ובתשובות AI…",
  visibilityRunningEta: "הבדיקה נמשכת בדרך כלל בין דקה לארבע דקות. אפשר להשאיר את העמוד פתוח.",
  visibilityRunningSlow:
    "אנחנו עדיין אוספים את הנתונים ומשלימים את דוח הנראות שלכם. הבדיקה עשויה להימשך עוד מספר רגעים. נא להשאיר את העמוד פתוח.",
  visibilityManualCheckButton: "בקשו בדיקה ידנית",
  visibilityConfirmRecapTitle: "לפני הבדיקה — וודאו שהפרטים נכונים",
  visibilityStep2ScanDone: "הסריקה הראשונית של האתר הושלמה בהצלחה.",
  visibilityStep2SectionBusiness: "פרטי העסק",
  visibilityStep2SectionOfferings: "מה העסק מציע",
  visibilityStep2SectionSearch: "מיקום החיפוש בגוגל",
  visibilityStep2SectionPhrases: "ביטויי החיפוש לבדיקה",
  visibilitySearchFromHelp: "בחרו מאיזה אזור תרצו לדמות חיפוש של לקוח פוטנציאלי בגוגל.",
  visibilityPhysicalLocationLabel: "כתובת / מיקום פיזי (משרד או סניף)",
  visibilitySearchModeLocal: "המיקום המקומי שזוהה",
  visibilitySearchModeCountry: "כל הארץ",
  visibilitySearchModeOtherCity: "בחירת עיר אחרת",
  visibilityInferenceIncompleteHint:
    "לא הצלחנו לזהות מספיק שירותים או ביטויי חיפוש מהאתר. מלאו ידנית את השדות למטה — זה ישפר את איכות הבדיקה.",
  visibilityGenericNameWarning:
    "נראה ששם העסק זהה לביטוי חיפוש כללי. לפני בדיקת זיהוי ב־AI, אשרו את שם העסק האמיתי.",
  visibilityBusinessActivityLabel: "אזור פעילות העסק",
  visibilitySearchFromLabel: "מיקום החיפוש בגוגל",
  visibilitySearchCountryWide: "כל הארץ",
  visibilityUnsupportedSettlement:
    "היישוב שהוזן אינו נתמך אצל ספק החיפוש. בחרו עיר מהרשימה או «כל הארץ».",
  visibilityFieldNeedsConfirmation: "לא זוהה בוודאות — נא לאשר",
  visibilityFieldVerified: "זוהה מהאתר — נא לוודא לפני הבדיקה",
  visibilitySettlementCustomPlaceholder: "יישוב אחר (בדיקת התאמה…)",
  visibilitySourceLinkLabel: "למקור",
  visibilitySearchLocationLabel: "מיקום החיפוש שנבדק",
  visibilitySectionGoogle: "תוצאות בגוגל",
  visibilitySectionOpenAi: "תשובות OpenAI",
  visibilityDiscoveryTitle: "מה ה־AI מציע ללקוחות שמחפשים את השירות?",
  visibilityDiscoveryExplainer: "שאלנו שתי שאלות של לקוחות פוטנציאליים בלי לציין את שם העסק.",
  visibilityDiscoveryNoneTwo: "העסק לא הוזכר בשתי התשובות שקיבלנו בבדיקה הזו.",
  visibilitySectionBrandTitle: "מה ה־AI יודע על העסק לפי שמו?",
  visibilityBrandNotVerified: "לא ניתן היה לאמת שהתשובה מתייחסת לעסק שלכם.",
  visibilitySectionProfiles: "נוכחות העסק באינטרנט",
  visibilityExternalWebIncomplete: "אזכורי רשת: לא ניתן היה להשלים את הבדיקה",
  visibilityExternalWebMentionsTitle: "אזכורי רשת מאומתים",
  visibilityMapsRankingNotMeasured: "דירוג במפות לא נמדד בבדיקה זו. אם יש קישור לפרופיל המפות באתר — הוא מוצג למטה.",
  visibilityRecFindingLabel: "מה מצאנו?",
  visibilityRecActionLabel: "מה כדאי לעשות?",
  visibilityProfilesFoundTitle: "פרופילים ואינדקסים שנמצאו",
  visibilityAiEvidenceFromAnswer: "מתוך תשובת ה־AI",
  visibilitySectionPromote: "צעדים נוספים",
  visibilityManualRecTitle: "בדיקה ידנית מומלצת",
  visibilityManualRecAction:
    "השוו ידנית בגוגל במובייל את הביטויים שבחרתם, ובדקו האם השירות והאזור מופיעים בעמודי האתר הרלוונטיים.",
  visibilityDemoNote: "נתוני דוגמה לבדיקה — לא דירוג חי בגוגל",
  visibilityAiUnavailable: "בדיקת תשובות AI אינה זמינה כרגע. שאר הדוח ממשיך לעבוד כרגיל.",
  visibilityGoogleUnavailable: "בדיקת גוגל (אורגני וסקירת AI) אינה זמינה כרגע. שאר הדוח ממשיך לעבוד כרגיל.",
  visibilityUnavailable: "בדיקת הנראות לא זמינה כרגע.",
  visibilityLimit:
    "הבדיקה היומית כבר נוצלה. אפשר לחזור מחר, או לבקש מאיתנו בדיקה ידנית.",
  visibilityError: "בדיקת הנראות לא הושלמה. נסו שוב מאוחר יותר.",
  visibilityNeedQuery: "הזינו לפחות ביטוי חיפוש אחד.",
  visibilityPartialNote: "תוצאה חלקית — חלק מהביטויים לא הושלמו",
  visibilityCheckedAt: "מועד בדיקה",
  visibilityColOrganic: "מיקום אורגני",
  visibilityColAi: "סקירת AI",
  visibilityConsultBridge: "רוצים לדעת מה כדאי לקדם קודם?",
  automatedResultsDisclaimer:
    "תוצאות הבדיקה מבוססות על ניתוח אוטומטי באמצעות בינה מלאכותית (AI) ומקורות מידע חיצוניים. ייתכנו אי־דיוקים, ולכן התוצאות משמשות להערכה ראשונית ואינן תחליף לבדיקה מקצועית מקיפה.",
  professionalExtendedCta:
    "רוצים לדעת איך האתר שלכם מתמודד מול המתחרים? קבלו בדיקה מקצועית מורחבת הכוללת ניתוח קישורים נכנסים והמלצות אישיות לשיפור הנראות בגוגל וב-AI.",
  professionalExtendedCtaButton: "השאירו פרטים לבדיקה מקצועית",
  visibilityProviderCost: "עלות API בפועל לדוח:",
  formTitleAfterVisibility: "רוצים לדעת איזה עמוד כדאי לקדם כדי לקבל יותר פניות?",
  formTitleConsult: "רוצים שיותר לקוחות ימצאו את העסק שלכם בגוגל וב־AI?",
  formBodyConsult:
    "נעזור לכם להבין את תוצאות הבדיקה, לזהות הזדמנויות לקידום העסק ולבנות עבורכם דרך פעולה שתתאים למטרות שלכם.",
  formSubmitConsult: "קבלו ייעוץ והמלצות לקידום העסק",
  formSubmit: "חזרו אליי עם המלצה",
  speedButton: "בדקו מהירות",
  speedRunning: "בודקים מהירות במובייל…",
  speedScoreLabel: "ציון ביצועים (מובייל)",
  speedLabNote: "מדידת מעבדה לדף הבית שנבדק — לא בהכרח כמו מכשיר אמיתי ברשת סלולרית.",
  speedTipGeneric: "כדאי לצמצם משקל תמונות ולדחות סקריפטים שאינם חיוניים בטעינה הראשונית.",
  speedNoScore: "ממשק PageSpeed לא החזיר ציון ביצועים לעמוד הזה. אפשר לנסות שוב בעוד כמה דקות.",
  speedRetry: "נסו שוב",
  speedUnavailable: "בדיקת המהירות אינה זמינה כרגע.",
  speedLimit: "הגעתם למכסה היומית של בדיקות המהירות. נסו שוב מחר.",
  speedError: "בדיקת המהירות לא הושלמה. נסו שוב מאוחר יותר.",
  formNote: "שיחת היכרות ללא התחייבות.",
  callLabel: "מעדיפים להתקשר?",
  nameLabel: "שם",
  phoneLabel: "טלפון",
  success: "קיבלנו את הפרטים. נחזור אליכם לשיחת ייעוץ קצרה.",
  errorInvalid: "כתובת לא תקינה. אפשר דומיין בלי https (למשל example.co.il) או כתובת מלאה עם https:// או http://.",
  errorLimit: "הגעתם למכסה היומית של הבדיקות. נסו שוב מחר, או השאירו פרטים ונחזור אליכם.",
  errorUnread: "לא הצלחנו לקרוא את האתר. בדקו את הכתובת, או השאירו פרטים ונבדוק אותו בשיחה.",
  errorDns: "לא מצאנו את הדומיין ברשת. בדקו שהכתובת נכונה ונסו שוב, או השאירו פרטים ונבדוק ידנית.",
  errorTimeout: "האתר לא הגיב בזמן. ייתכן שהוא איטי או לא זמין כרגע — נסו שוב או השאירו פרטים.",
  errorBlocked: "לא ניתן לבדוק את האתר אוטומטית מרחוק. אפשר להשאיר פרטים ונחזור אליכם אחרי בדיקה ידנית.",
  errorHttp: "השרת של האתר החזיר שגיאה. נסו שוב מאוחר יותר או השאירו פרטים.",
  errorScanBlocked:
    "לא הצלחנו להשלים את סריקת האתר באופן אוטומטי. ייתכן שהאתר מוגן מפני סריקות. השאירו פרטים ונשמח לבצע עבורכם בדיקה מקצועית.",
  errorNotHtml: "הכתובת לא החזירה דף אינטרנט שניתן לקרוא.",
  errorEmpty: "דף הבית נראה ריק או חסום לקריאה אוטומטית.",
  errorGeneric: "לא ניתן להשלים את הבדיקה כרגע. נסו שוב בעוד רגע.",
  errorService: "שירות הבדיקה לא זמין כרגע בשרת. נסו שוב מאוחר יותר, או השאירו פרטים.",
  errorRateLimited:
    "האתר הגביל בקשות לרגע. לא סימנו את זה כקישור שבור — נסו שוב בעוד דקה או השאירו פרטים.",
  retryScan: "נסו שוב",
  pillarsTitle: "מה הבדיקה בודקת",
  pillars: [
    {
      icon: "search",
      title: "נראות בגוגל",
      text: "כותרת עמוד, תיאור מטא, סימון אינדוקס וכותרת ראשית בעמודים שנפתחו.",
    },
    {
      icon: "layout",
      title: "מבנה וכותרות",
      text: "האם לעמודים יש כותרת ברורה, והאם יש כפילויות בין עמודי שירות.",
    },
    {
      icon: "contact",
      title: "דרכי יצירת קשר",
      text: "קישור חיוג, וואטסאפ, טופס וניווט ליצירת קשר — במיוחד במובייל.",
    },
  ],
  faqTitle: "שאלות נפוצות על בדיקת נראות",
  faq: [],
};

const EN: SiteCheckCopy = {
  path: SITE_CHECK_EN_PATH,
  seoTitle: "Free website check – SEO, Google rankings & AI visibility | ADWRKS",
  seoDescription:
    "Check for free how your business appears on Google, in AI Overviews, and in OpenAI answers. Get rankings sample, site health, links, and improvement tips. No commitment.",
  badge: "Free website check · no commitment",
  title: "Free business visibility check on Google and AI",
  seoFocusTitle: "Free SEO check — Google rankings and AI visibility",
  lead: "Paste your website address and see where customers might find you today — on Google, in AI Overviews, and in model answers — with practical next steps, free and with no commitment.",
  urlLabel: "Website address",
  urlPlaceholder: "example.com",
  submit: "Check my visibility",
  runningActive: "Checking the site…",
  immediateNote: "First results without leaving your details",
  demoLabel: "Sample result",
  demoLine: "Contact page · The phone number on the site isn't tappable",
  resultsTitle: "Check results",
  resultsNowTitle: "What should you do now?",
  clearBusinessSummary:
    "In this first check the site looks orderly: we did not find a standout issue that would stop someone from understanding your offer or getting in touch. You can keep growing visibility without an urgent fix.",
  recommendedStepLabel: "Recommended next step",
  findingExampleLabel: "Open example",
  findingRelatedLabel: "Open another page",
  auditScoreTitle: "Site health",
  auditScoreNote: "Secondary score from sampled pages. Mobile speed and search visibility are measured separately.",
  unverifiedImages: "We checked image URLs but did not get a response that confirmed loading.",
  auditMetricLabels: {
    title: "Pages with a unique title tag",
    description: "Pages with a unique search-result description",
    h1: "Pages with a main heading (H1)",
    indexing: "Pages without a noindex indexing block",
    links: "Valid links out of links probed",
    images: "Available images out of images probed",
    purchase: "Products with a detected purchase option",
    contact: "Key pages with a way to contact you",
  },
  whatWeCheckedHeading: "What did we check on the site?",
  pagesScannedUnit: "pages",
  scopeHeading: "By topic",
  topicSeoTitle: "Titles and search snippets",
  topicLinksTitle: "Links and action buttons",
  topicImagesTitle: "Leading images",
  metricContent: "Content pages opened",
  metricFindings: "Priority findings",
  metricBroken: "Broken links verified",
  speedCardTitle: "Mobile speed",
  speedUnavailableConfig: "Speed check isn't available right now. You can try again later.",
  speedUpstreamError: "The PageSpeed API did not return a result right now. Try again later.",
  whyLabel: "Why it matters",
  impactLabel: "What this means for visitors",
  checkedHeading: "Pages checked",
  pagesFailedLabel: "Pages that didn't load",
  noFindingsTitle: "Nothing standout showed up in the checks we ran",
  positiveHeading: "What looked fine in this check",
  formTitle: "Want to know what to prioritize first?",
  formTitlePromote: "Want to know what to prioritize first?",
  formTitleClear: "Want to know what to prioritize first?",
  formTitleFailure: "We'll get back after a manual check",
  formTitleManualVisibility: "Want us to check your visibility manually?",
  formBodyManualVisibility:
    "Leave your name and phone. We'll attach the site URL and phrases you chose and get back to you about the check.",
  formSubmitManualVisibility: "Send manual visibility request",
  formBody: "",
  formBodyPromote:
    "On a call we'll review what we found and suggest a first step for the service or product you care about most.",
  formBodyFindings: "On a call we can explain how to address the findings in this report and help prioritize pages based on your goals.",
  formBodyClear:
    "We'll walk through the visibility report and scan findings and help you prioritize next steps for the services and phrases that matter to you.",
  pageTypeHeading: "Summary by page types",
  businessInsightsHeading: "Additional findings",
  visibilityCardTitle: "Step 2 — visibility in Google and AI",
  visibilityCardLead:
    "We finished scanning your site. The initial check results appear further down this page.\n\nNext we will check how potential customers find your business in Google and AI answers. Confirm the details below and choose up to three relevant search phrases.",
  visibilityPhraseDiscoveryHint:
    "Choose phrases customers might search before they know your business. Do not include the business name in these phrases.",
  visibilityPhraseBrandError:
    "This phrase includes the business name or domain. Edit it to a discovery phrase customers type before they know you.",
  visibilityQueryLabel1: "Phrase 1",
  visibilityQueryLabel2: "Phrase 2",
  visibilityQueryLabel3: "Phrase 3 (optional)",
  visibilityQueryOptional: "You can add a third phrase",
  visibilityCountryLabel: "Country",
  visibilityCountryIl: "Israel",
  visibilityLanguageLabel: "Search language",
  visibilityLangHe: "Hebrew",
  visibilityLangEn: "English",
  visibilityDeviceLabel: "Device",
  visibilityDeviceMobile: "Mobile",
  visibilityDeviceDesktop: "Desktop",
  visibilityButton: "Check these phrases",
  visibilityRunning: "Checking visibility…",
  visibilityRunningMain: "Checking where the business shows up in Google and AI answers…",
  visibilityRunningEta: "This usually takes one to four minutes. You can keep this page open.",
  visibilityRunningSlow:
    "We are still gathering data and completing your visibility report. The check may take a few more moments. Please keep this page open.",
  visibilityManualCheckButton: "Request a manual check",
  visibilityConfirmRecapTitle: "Before we run — confirm these details",
  visibilityStep2ScanDone: "The initial site scan completed successfully.",
  visibilityStep2SectionBusiness: "Business details",
  visibilityStep2SectionOfferings: "What the business offers",
  visibilityStep2SectionSearch: "Google search location",
  visibilityStep2SectionPhrases: "Search phrases to check",
  visibilitySearchFromHelp: "Choose which area to simulate a potential customer searching in Google.",
  visibilityPhysicalLocationLabel: "Physical address (office or branch)",
  visibilitySearchModeLocal: "Detected local area",
  visibilitySearchModeCountry: "Countrywide",
  visibilitySearchModeOtherCity: "Choose another city",
  visibilityInferenceIncompleteHint:
    "We could not infer enough services or search phrases from the site. Fill in the fields below manually for a better check.",
  visibilityGenericNameWarning:
    "The business name looks like a generic search phrase. Confirm the real business name before we run the brand AI check.",
  visibilityBusinessActivityLabel: "Business activity area",
  visibilitySearchFromLabel: "Google search location",
  visibilitySearchCountryWide: "Countrywide",
  visibilityUnsupportedSettlement:
    "This settlement is not supported by our search provider. Pick a listed city or countrywide.",
  visibilityFieldNeedsConfirmation: "Not identified with certainty — please confirm",
  visibilityFieldVerified: "Identified from your site — please confirm before running",
  visibilitySettlementCustomPlaceholder: "Other settlement (we will verify…)",
  visibilitySourceLinkLabel: "Source",
  visibilitySearchLocationLabel: "Search location checked",
  visibilitySectionGoogle: "Google results",
  visibilitySectionOpenAi: "OpenAI answers",
  visibilityDiscoveryTitle: "What does AI suggest to customers searching for this service?",
  visibilityDiscoveryExplainer:
    "We asked two customer-style questions without using your brand name.",
  visibilityDiscoveryNoneTwo: "The business was not mentioned in the two answers we received in this run.",
  visibilitySectionBrandTitle: "What does AI know about the business by name?",
  visibilityBrandNotVerified: "We could not verify that the answer refers to your business.",
  visibilitySectionProfiles: "Business presence online",
  visibilityExternalWebIncomplete: "Web mentions: could not complete this check",
  visibilityExternalWebMentionsTitle: "Verified web mentions",
  visibilityMapsRankingNotMeasured:
    "Map placement was not measured in this check. If your site links to a Maps profile, it is listed below.",
  visibilityRecFindingLabel: "What we found",
  visibilityRecActionLabel: "What to do next",
  visibilityProfilesFoundTitle: "Profiles and listings found",
  visibilityAiEvidenceFromAnswer: "From the AI answer",
  visibilitySectionPromote: "More steps",
  visibilityManualRecTitle: "Manual follow-up recommended",
  visibilityManualRecAction:
    "Compare your chosen phrases in mobile Google, and check that service and area appear on the right site pages.",
  visibilityDemoNote: "Sample data for testing — not live Google rankings",
  visibilityAiUnavailable: "AI answer checks are not available right now. The rest of the report still applies.",
  visibilityGoogleUnavailable: "Google search (organic + AI overview) is not available right now. The rest of the report still applies.",
  visibilityUnavailable: "Visibility check is not available right now.",
  visibilityLimit:
    "Today’s visibility check is already used. Come back tomorrow, or ask us for a manual check.",
  visibilityError: "Visibility check did not finish. Try again later.",
  visibilityNeedQuery: "Enter at least one search phrase.",
  visibilityPartialNote: "Partial result — some phrases did not complete",
  visibilityCheckedAt: "Checked at",
  visibilityColOrganic: "Organic position",
  visibilityColAi: "AI overview",
  visibilityConsultBridge:
    "Want to know which page to strengthen first and which searches to focus on?",
  automatedResultsDisclaimer:
    "The results are based on automated AI analysis and external data sources. Inaccuracies may occur. These results provide an initial assessment and are not a substitute for a comprehensive professional review.",
  professionalExtendedCta:
    "Want to see how your site compares to competitors? Request an extended professional review with inbound-link analysis and personalized recommendations for visibility on Google and in AI.",
  professionalExtendedCtaButton: "Leave details for a professional review",
  visibilityProviderCost: "Actual API cost for this report:",
  formTitleAfterVisibility: "Want to know which page to promote for more leads?",
  formTitleConsult: "Want more customers to find your business on Google and AI?",
  formBodyConsult:
    "We'll help you understand the results, spot opportunities to grow the business and build a plan of action that fits your goals.",
  formSubmitConsult: "Get advice and recommendations for your business",
  formSubmit: "Call me back with a recommendation",
  speedButton: "Check speed",
  speedRunning: "Checking mobile speed…",
  speedScoreLabel: "Performance score (mobile)",
  speedLabNote: "Lab measurement for the homepage we checked — not necessarily the same as a real phone on mobile data.",
  speedTipGeneric: "Consider trimming image weight and deferring scripts that are not needed on first load.",
  speedNoScore: "PageSpeed did not return a performance score for this page. Try again in a few minutes.",
  speedRetry: "Try again",
  speedUnavailable: "Speed check is not available right now.",
  speedLimit: "You've reached today's speed check limit. Try again tomorrow.",
  speedError: "The speed check did not complete. Try again later.",
  formNote: "An introductory call, with no commitment.",
  callLabel: "Prefer to call?",
  nameLabel: "Name",
  phoneLabel: "Phone",
  success: "Got it. We'll call you back for a short consult.",
  errorInvalid:
    "Invalid address. Use a domain without https (e.g. example.com) or a full URL with https:// or http://.",
  errorLimit: "You've reached today's check limit. Try again tomorrow, or leave your details and we'll call.",
  errorUnread: "We couldn't read that site. Check the address, or leave your details and we'll look at it on the call.",
  errorDns: "We couldn't find that domain. Check the spelling and try again, or leave your details for a manual review.",
  errorTimeout: "The site didn't respond in time. It may be slow or down — try again or leave your details.",
  errorBlocked: "We can't run an automatic check on this site from here. Leave your details and we'll follow up manually.",
  errorHttp: "The site's server returned an error. Try again later or leave your details.",
  errorScanBlocked:
    "We couldn't finish an automatic scan of this site. It may be protected against scans. Leave your details and we'll gladly review it for you.",
  errorNotHtml: "That address didn't return a readable web page.",
  errorEmpty: "The homepage looks empty or blocked for automatic reading.",
  errorGeneric: "The check couldn't be completed just now. Try again in a moment.",
  errorService: "The check service isn't available on the server right now. Try again later or leave your details.",
  errorRateLimited:
    "The site briefly limited requests. We didn't treat that as a broken link — try again in a minute or leave your details.",
  retryScan: "Try again",
  pillarsTitle: "What the check looks at",
  pillars: [
    {
      icon: "search",
      title: "Google visibility",
      text: "Page title, meta description, index flags, and main headings on opened pages.",
    },
    {
      icon: "layout",
      title: "Structure and headings",
      text: "Whether pages have a clear title and whether service pages duplicate each other.",
    },
    {
      icon: "contact",
      title: "Ways to get in touch",
      text: "Call links, WhatsApp, forms, and contact navigation — especially on mobile.",
    },
  ],
  faqTitle: "Visibility check — frequently asked questions",
  faq: [],
};

export function getSiteCheckCopy(locale: Locale): SiteCheckCopy {
  const base = locale === "en" ? EN : HE;
  const marketing = getSiteCheckMarketing(locale);
  return { ...base, faq: marketing.faq };
}