# PR43 — `resolve_poisoned_results` ואמינות דירוג אורגני

## רקע (הרצה 3.12.2026, checkId `8ad56136-5f98-40b2-baa4-a62d2d58384a`)
- goto פענח יעדים, אך Ubersuggest הראה מקומות 3/7/8 לעומת „לא נמצא” / Timeout בדוח.
- חשד ל־poisoned SERP (תוצאות שגויות בבקשות אוטומטיות).

## מה נוסף
- `DATAFORSEO_RESOLVE_POISONED_RESULTS` (`1` / `true` / `yes`) מוסיף `resolve_poisoned_results: true` לבקשות Live Organic.
- לוג: `poisonedCorrectedCount` בשורת `phrase`, ו־`fromWeb: true` בשורות `organic_result` כשה־`checks` של הספק כולל `from_web`.
- timeout בקשה עלה ל־**240s** (מתחת ל־300s של ה־route; DataForSEO מציין עד ~260s עם goto + poisoned).

## עלות (לפי [DataForSEO](https://dataforseo.com/update/detect-and-resolve-poisoned-google-results-with-dataforseo-serp-api), Live normal)
| מצב | לביטוי (אומדן) | דוח 3 ביטויים |
|-----|----------------|---------------|
| ללא poisoned | ~$0.002 בסיס + ~$0.002 async AI | ~$0.012 ביניין |
| עם `resolve_poisoned_results` | **+~$0.002 קבוע לכל task** (גם אם לא זוהה poisoning) | **+~$0.006 נוסף** |

**לפני הפעלה בפרודקשן:** הגדירו את המשתנה רק אחרי אישור בעלים. ה־API `GET /api/search-visibility/` מחזיר `costEstimate` מעודכן כשהדגל פעיל ב־runtime.

## מדדים ומסקנות
ללא שינוי לוגי מלבד הבטחה קיימת: שורות `missing` / `unverified` (`partialError`, `organicUnverified`) לא נספרות ב־`scoreGoogleOrganic`, לא ב־`organicHeadline` כ־usable, ולא ב־`buildVisibilityRecommendations` כ־„לא נמצא”.