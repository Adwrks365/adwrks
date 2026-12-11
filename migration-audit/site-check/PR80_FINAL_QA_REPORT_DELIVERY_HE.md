# PR #80 — QA סופי, דוח ללקוח, שיתוף ומייל (Preview)

**PR:** https://github.com/Adwrks365/adwrks/pull/80  
**Branch:** `feat/phase-b2-professional-audit-foundation`  
**Baseline:** `cd20297` → HEAD (לאחר מסירה זו)

## Build ו-QA

| בדיקה | סטטוס | הערה |
|--------|--------|------|
| `npm run typecheck` | PASS | |
| `npm run test:professional-audit-unit` | PASS | כולל share file-mock + תצוגה |
| `npx tsx --test src/lib/tracking-tags/detect.test.ts` | PASS | |
| `NODE_ENV=production npm run build` (מארח) | PASS | כולל `/report/audit/[token]` |
| `npm run build:docker` (Node 22) | **FAIL (Turbopack)** | שגיאת `AssetContent::file was canceled` ב-Docker volume — אימות build בוצע במארח עם `NODE_ENV=production` |
| Vercel Preview (לפני push זה) | PASS על `cd20297` | יתעדכן ל-HEAD אחרי push |

## זיהוי תגים — adwrks.co.il

**שורש הפער (מאומת):**
- GA4 / Google Ads נטענים **רק בדפדפן** (`GoogleTags.tsx` — דחייה + אינטראקציה), לא ב-HTML הסטטי.
- המזהים קיימים בבאנדל `_next/static/.../0jtsq5p49gc-o.js` ולא בכל מדגם הסקריפטים הקודם.

**אחרי הרחבת מכסת corpus (Wave 2 משותף):**

| מערכת | סטטוס | מזהה ציבורי |
|--------|--------|-------------|
| GA4 | **partial** (לא detected מלא) | `G-T4TE22LLC1` |
| Google Ads | **partial** | `AW-11221673873` |

אין hardcode של מזהי ADWRKS בסורק — זיהוי ממחרוזות בקוד שנמשך.

קובץ: `migration-audit/site-check/pr80-qa/adwrks-tracking-probe.json`

## דוח ללקוח

- מסלול פנימי: `/admin/professional-audit/{checkId}/report/`
- לוגו ADWRKS, סיכום מנהלים, מודולים, פרטי התקשרות — **ללא** עלויות / CRM / UUID
- **הורדת PDF:** כפתור נפרד — `jspdf` + `html2canvas` (לקוח, ללא שירות בתשלום)
- **הדפסה:** כפתור נפרד (A4, RTL ב-CSS)

דוגמת PDF (Playwright): `node scripts/qa-pr80-client-report-pdf.mjs` עם `PR80_SAMPLE_CHECK_ID` + שרת מקומי — דורש check קיים.

## שיתוף מאובטח

| רכיב | סטטוס |
|------|--------|
| SQL install/verify/rollback | **מוכן להתקנה** — `web/supabase/professional-audit-report-share-*.sql` |
| API ציבורי | **פעיל בקוד** — `/api/public/professional-audit-report/[token]/` + `/report/audit/[token]/` |
| אחסון token (hash בלבד) | SQL או `PROFESSIONAL_AUDIT_SHARE_MOCK_DIR` ל-QA |
| ב-Preview ללא SQL/MOCK | כפתור שיתוף מחזיר 503 — **לא מזויף** |

## שליחה במייל

| רכיב | סטטוס |
|------|--------|
| תצוגה מקדימה + אישור | **פעיל** (ממשק מסירה בתוצאות) |
| Resend אמיתי | רק בלי `PROFESSIONAL_AUDIT_EMAIL_MOCK_DIR` |
| QA | **mock** — קבצים בתיקיית mock, **לא** נשלח מייל |

## PageSpeed Preview

מפתח `PAGESPEED_API_KEY` חסר ב-Preview — UI: «לא זמין — נדרש מפתח API» (לא מודול בתשלום).  
להעתקת המפתח הקיים ל-Preview branch ב-Vercel (Config / Environment Variables) — **בלי** ליצור מפתח חדש ו**בלי** לגעת ב-Production.

## בדיקה חזותית (מגבלה)

SSO / Vercel Preview חוסם אוטומציה מלאה ללא bypass. אימות ידני נדרש: פתיחת בדיקה קיימת מההיסטוריה, דוח ללקוח, Desktop + Mobile.

## UAT קצר לבעל האתר

1. התחברות Preview → היסטוריה → פתיחת בדיקת adwrks.co.il הקיימת (ללא הרצה מחדש).
2. לוודא: עברית, אין `[object Object]`, ספירת תגים (נבדקו/זוהו/חלקי/לא בסריקה).
3. «דוח ללקוח» → הורדת PDF + הדפסה.
4. (אחרי SQL או MOCK) «יצירת קישור שיתוף» → פתיחה בחלון פרטי.
5. PageSpeed — לצפות בהודעת מפתח חסר; אופציונלי להגדיר מפתח ב-Vercel Preview.

## חסמים

- Merge / Production / SQL חי — לא בוצע
- שיתוף ב-Preview עד SQL או `MOCK_DIR`
- צילומי מסך — בעל האתר / bypass