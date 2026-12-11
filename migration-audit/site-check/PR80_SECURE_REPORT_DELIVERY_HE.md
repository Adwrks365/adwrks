# PR #80 — מסירת דוח מאובטחת ואינטגרציה סופית

**Baseline:** `3064b9c`  
**Commit מסירה:** `682c212` (אחרי `3064b9c`)  
**PR:** https://github.com/Adwrks365/adwrks/pull/80  
**Supabase (משותף Preview+Prod):** `zdtdypwndphsytdsckto` — **SQL לא הורץ**

## 1. Owner UAT — עיצוב

אין שינוי מבנה מסך התוצאות (KPI, סיכום, אקורדיונים, פעולות דוח). רק השלמת מסירה.

## 2. PDF

| מסלול | סטטוס | הערות |
|--------|--------|--------|
| הורדה ישירה (jspdf+html2canvas) | **פעיל** | תמונה ב-A4, כל המודולים (אקורדיון נפתח ל-PDF) |
| הדפסה / Playwright | **מומלץ לטקסט ניתן לחיפוש** | `qa-pr80-pdf-searchable.mjs` + `QA_BASE_URL` |
| דוגמה מקומית (QA) | **נוצר** | `migration-audit/site-check/pr80-qa/client-report-sample-direct.pdf` (~61KB, Chromium print, טקסט ניתן לחיפוש, לוגו ADWRKS) |
| דוגמה מדויקת מ-check `ddf76e24-…` | **דורש service role Preview** | `node scripts/qa-pr80-export-check-fixture.mjs` then Preview report URL |

בדיקה `ddf76e24-7335-4b6f-851f-3c422526081c` — ללא סריקה חדשה; ייצוא מה-`agency_check_runs` (data_lane=preview).

## 3. SQL שיתוף — audit ו-URL

**סדר התקנה ידני (אחרי אישור בעלים):**

1. `professional-audit-report-share-preflight.sql` (קריאה בלבד)
2. `professional-audit-report-share-install.sql`
3. `professional-audit-report-share-verify.sql`
4. בהפעלה: `PROFESSIONAL_AUDIT_REPORT_SHARE_SQL=1` ב-Preview, ואז ב-Prod

**Rollback:** `professional-audit-report-share-rollback.sql`

קישורי SQL (commit `682c212`):

- [Preflight](https://github.com/Adwrks365/adwrks/blob/682c212/web/supabase/professional-audit-report-share-preflight.sql)
- [Install](https://github.com/Adwrks365/adwrks/blob/682c212/web/supabase/professional-audit-report-share-install.sql)
- [Verify](https://github.com/Adwrks365/adwrks/blob/682c212/web/supabase/professional-audit-report-share-verify.sql)
- [Rollback](https://github.com/Adwrks365/adwrks/blob/682c212/web/supabase/professional-audit-report-share-rollback.sql)

דוגמת PDF: [client-report-sample-direct.pdf](https://github.com/Adwrks365/adwrks/blob/682c212/migration-audit/site-check/pr80-qa/client-report-sample-direct.pdf)

**אבטחה:** SECURITY DEFINER + `search_path ''`, RLS ללא מדיניות anon, GRANT ל-service_role בלבד, `token_hash` בלבד, `data_lane` לבידוד lane, rate limit ב-Postgres + fallback זיכרון, טבלת `professional_audit_report_delivery` לתיעוד מסירה (ללא token גולמי).

**GO / NO-GO SQL:** **GO** להתקנה ב-Preview לאחר אישור בעלים — **לא** להריץ עדיין ב-Prod.

## 4. ניהול שיתוף (ממשק)

- יצירת קישור (ברירת מחדל **30 יום**, בחירה 7–90)
- העתקה, רשימת קישורים (נוצר / תוקף / בוטל), ביטול
- היסטוריית מסירה (שיתוף, תצוגת מייל, mock מייל)
- GET `/api/admin/professional-audit/runs/[checkId]/share/`

## 5. מייל

Resend + mock (`PROFESSIONAL_AUDIT_EMAIL_MOCK_DIR`). **חי כבוי** (`PROFESSIONAL_AUDIT_EMAIL_LIVE` לא מופעל). נושא/תוכן ניתנים לעריכה, תצוגה מקדימה, idempotency, תיעוד ב-delivery log.

## 6. וואטסאפ

wa.me — ליד או ידני, נרמול 972, הודעה ניתנת לעריכה, ללא "נשלח בהצלחה".

## 7. היסטוריה

מ-`/admin/history/` → תוצאות → כל פעולות המסירה ללא סריקה חוזרת.

## 8. דוח ציבורי

`/report/audit/[token]` מחוץ ל-`[locale]` (ללא Google Tags). API: `no-store`, `noindex`, `Referrer-Policy: no-referrer`.

## 9. PageSpeed (Preview)

הוסף ל-Vercel **Preview env בלבד** (אותו מפתח קיים, לא ליצור חדש):

- `GOOGLE_PSI_API_KEY` = מפתח PSI הקיים בארגון  
- אין שינוי Production env.

## 10. QA

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | PASS (לאחר `next build`; נקה `.next/dev` אם נשאר שארית) |
| Unit professional audit (21) | PASS |
| `audit-professional-audit-report-share-sql.mjs` | PASS |
| `professional-audit-report-share-pg.integration.mjs` | SHARE_PG_OK |
| Wave 2 security / scan-api | PASS |
| `NODE_ENV=production npm run build` | PASS |

## 11. פעולות בעלים

1. אשר Preview UI + PDF לדוגמה  
2. הרץ SQL ב-Supabase **Preview** בלבד (סדר למעלה) + `PROFESSIONAL_AUDIT_REPORT_SHARE_SQL=1`  
3. בדיקת קישור אמיתי ל-check `ddf76e24-…`  
4. (אופציונלי) `GOOGLE_PSI_API_KEY` ב-Preview  
5. לאחר מיזוג נפרד מ-PR #81 — רגרסיה משולבת