# PR #80 — Production Readiness (post-PR81 merge)

**Commit:** `c56d241cf777d47db23ee8e43f26ea5846b5de10`  
**Base main:** `0558c04745430d12fb48273217f74a32cc143ea9`  
**PR:** https://github.com/Adwrks365/adwrks/pull/80  
**Supabase:** `zdtdypwndphsytdsckto` (משותף Preview+Production)

## 1. סנכרון main

- בוצע `merge origin/main` לענף `feat/phase-b2-professional-audit-foundation`.
- התנגשות יחידה: `routable-path-index.json` — נפתרה בהרצת `generate-routable-path-index.mjs`.
- תיקוני PR #81 (site-check, middleware, SiteCheckTool, SEO) **נשמרו**.

## 2. SQL שיתוף — תוצאה צפויה לפי שלב

| שלב | קובץ | תוצאה צפויה |
|-----|------|-------------|
| 1 | [Preflight](https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-report-share-preflight.sql) | `agency_check_runs_exists=true`; טבלאות שיתוף/delivery/rate **לא** קיימות לפני install |
| 2 | [Install](https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-report-share-install.sql) | 3 טבלאות + 4 פונקציות SECURITY DEFINER; **אין** מחיקת נתונים קיימים |
| 3 | [Verify](https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-report-share-verify.sql) | `table_ok`, `service_insert`, `anon_select=false` על שיתוף/delivery/rate |
| 4 | Rollback | [rollback.sql](https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-report-share-rollback.sql) מוחק **רק** אובייקטי שיתוף |

**אינטגרציה מבודדת:** `SHARE_PG_OK` + `PROFESSIONAL_AUDIT_REPORT_SHARE_SQL_AUDIT_OK`

**GO SQL:** **GO** (בטוח למסד המשותף — ללא CRM/תקציב/מחיקת ריצות) — **ביצוע ידני על ידי בעלים בלבד**.

## 3. משתני Production (לא לשנות ערכים כאן — רשימה בלבד)

| משתנה | Production (המלצה) | הערה |
|--------|-------------------|------|
| `AGENCY_DATA_LANE` | `prod` או לא מוגדר | ב-Preview: `preview` |
| `PROFESSIONAL_AUDIT_REPORT_SHARE_SQL` | `1` **אחרי** install SQL | ללא זה — שיתוף 503 |
| `PROFESSIONAL_AUDIT_EMAIL_LIVE` | `0` / לא מוגדר עד אישור | `1` + Resend לשליחה אמיתית |
| `PROFESSIONAL_AUDIT_BUDGET_STORE` | `supabase` | כמו היום לסוכנות |
| `PROFESSIONAL_AUDIT_LIVE_FREE_MODULES` | `1` | מודולים חינמיים |
| `PROFESSIONAL_AUDIT_ALLOW_PAID` | **לא** להפעיל | DataForSEO/OpenAI חסומים |
| `PAGESPEED_API_KEY` | מפתח קיים ב-Vercel | **לא** `GOOGLE_PSI_API_KEY` בקוד |
| `RESEND_API_KEY` + `CONTACT_FORM_FROM` | קיימים לטפסים | גם למייל דוחות כש-LIVE=1 |
| `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` | קיימים | agency admin + share |

## 4. QA משולב (אחרי merge)

| בדיקה | תוצאה |
|--------|--------|
| Typecheck | PASS |
| Production build | PASS (Node 26 מקומי; Vercel Node 22) |
| Professional audit unit (21) | PASS |
| Share PG integration | PASS |
| Share SQL static audit | PASS |
| Wave 2 security + scan-api | PASS |
| PR81 SEO — `audit-en-multilingual-seo` (build) | PASS |
| PR81 SEO — smoke 20 URLs (`BASE=http://127.0.0.1:3022`) | PASS |
| PDF sample | קיים ב-repo (`pr80-qa/client-report-sample-direct.pdf`) |

## 5. GO / NO-GO

| החלטה | מצב |
|--------|------|
| **SQL install** | **GO** — בעלים מריץ Preflight → Install → Verify |
| **Merge PR #80** | **GO** — לאחר SQL + verify + `PROFESSIONAL_AUDIT_REPORT_SHARE_SQL=1` ב-Production |
| **מייל/שיתוף חי** | **GO** — רק אחרי SQL + `PROFESSIONAL_AUDIT_EMAIL_LIVE=1` במפורש |

## 6. חסמים שנותרו

1. התקנת SQL ידנית ב-Supabase (לא בוצעה על ידי סוכן).
2. הפעלת env שיתוף/מייל ב-Vercel Production לאחר אישור.
3. PageSpeed במנהל: ודא `PAGESPEED_API_KEY` ב-Production (אותו מפתח — לא ליצור חדש).
4. ספקים בתשלום (DataForSEO/OpenAI) — נשארים כבויים.