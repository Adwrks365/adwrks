# אימות דירוגים — checkId `0b796d4a-e021-4102-88fe-c39ecd6b93d6` (3.12.2026 ~10:24 שעון ישראל)

## לוג ההרצה החיה
- פענוח `goto` הוחזר עם כתובות יעד תקינות (למשל `express-hovalot.co.il` ב־`rankGroup` 7 בביטוי „שירותי הובלה בירושלים”).
- רשומת `phrase` בלוג נקטעה לעיתים לפני סיום מערך `topOrganic`, ולכן לא ניתן היה לאמת את כל 19 התוצאות משורה אחת.

## שינוי בלוג (PR זה)
- שורת `kind: "phrase"` — מטא-דאטה, `reported`, ו־`trace` **בלי** המערך המלא (`organicResultCount` בלבד).
- שורה נפרדת `kind: "organic_result"` לכל תוצאה (`rankGroup`, `domain`, `url`, `unresolved?`, `taskId`, `query`).
- ב־`provider_task_error`: `taskStatusCode` ו־`taskStatusMessage` ב־`trace`.

## השוואה ל־`position-tracking-report-2026-12-03 (1).csv` (Ubersuggest)
| נתון | קובץ המעקב | הבדיקה החיה (3.12) |
|---|---|---|
| „שירותי הובלה בירושלים" | מקום **7** · `express-hovalot.co.il` | לא נמצא בדוח (19 תוצאות שנבדקו) |
| רמת מיקום | Hebrew / Israel (מדינה) | ירושלים (`providerLocationCode` עיר) |
| עומק | Top 10 במעקב | 20 אורגני (`rank_group`) |

**הסיבה לפער נותרת פתוחה.** אפשרויות סבירות (ללא הוכחה מספקת מהלוג הקודם): מיקום עיר מול מדינה, הפרש זמן/מכשיר/SERP, או הבדל בין Ubersuggest ל־DataForSEO live. עם הלוג המפורק אחרי הפריסה אפשר לחפש ב־Vercel לפי `checkId` שורות `organic_result` ולראות האם הדומיין מופיע בכלל.

## מה לא עשינו ב־PR
- לא הורצה בדיקה בתשלום.
- לא שינינו לוגיקת התאמת דומיין או עומק — רק נראות, גלילה ולוג.