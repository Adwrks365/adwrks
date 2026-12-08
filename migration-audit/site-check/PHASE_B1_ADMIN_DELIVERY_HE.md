# Phase B1 — PR תשתית ניהול (מסירה)

**ענף:** `feat/phase-b1-admin-foundation`  
**Baseline:** `ca857fb`  
**מקור:** פיצול מ-PR #72 — **ללא** מרכז כלים ציבורי (משולב ב-PR הציבורי הנפרד).

## עצמאות

- אין נתיבי `/כלי-בדיקה/` או שינויי `lib/tools` — ניתן למזג אחרי או לפני PR הציבורי.
- `AGENCY_LEADS_STORE` כבוי בפרודקשן עד אישור — ללא שמירת לידים בלי env.

## SQL (הצעה — לא הוחל)

קובץ: `web/supabase/agency-admin-phase-b1.sql`  
פרויקט: `zdtdypwndphsytdsckto` בלבד.

| טבלה | תפקיד |
|------|--------|
| `agency_admin_profiles` | `user_id` → auth.users, `role` admin/manager |
| `agency_leads` | לידים מטופסי האתר, `idempotency_key` יומי |
| `agency_check_runs` | ארכיון בדיקות מקצועיות (B2+) |

**RLS:** admin = CRUD; manager = SELECT בלבד על לידים ו-check_runs; anon ללא גישה.  
**אין שינוי** ל-`visibility_*`, `article_rating_*`.

אימות סטטי: `npm run audit:agency-admin-sql`

## לידים

`POST /api/contact/` → Resend (כרגיל) → `persistAgencyLeadIfEnabled` (fail-open).  
כשל DB מתועד ב-`[agency-leads] persist_*` **ללא PII** בלוג.

## Auth

- Supabase Auth + שורת פרופיל ידנית למנהל ראשון  
- `service_role` רק בשרת (`createAdminServiceClient`)  
- `/admin/*`: noindex, no-store

## בדיקות אבטחה (ידני + Preview)

- [ ] `/admin/leads` ללא session → redirect login  
- [ ] manager: צפייה בלידים, PATCH → 403  
- [ ] `GET /api/admin/leads` ללא cookie → 401  
- [ ] אין הרשמת signup ציבורית

## QA מקומי

`npm run typecheck`, `npm run build` (בלי `NODE_ENV=development`), `npm run audit:agency-admin-sql`  
PG integration: בסביבה מבודדת בלבד — לא מול Preview המשותף.

## Preview

_(URL אחרי push)_

## מיזוג

משני ל-PR הציבורי — לא לפרודקשן עד אישור SQL + env + מנהל ראשון.