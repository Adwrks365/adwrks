# Agency Admin Phase B1 — RLS והרשאות

קובץ SQL: `agency-admin-phase-b1.sql`  
אימות read-only: `npm run verify:agency-admin-sql` עם `VERIFY_DATABASE_URL`.

## טבלאות

| טבלה | מטרה |
|------|------|
| `agency_admin_profiles` | תפקיד (`admin`/`manager`), `env_lane`, `is_active` |
| `agency_leads` | פניות טפסים |
| `agency_check_runs` | היסטוריית בדיקות |
| `agency_login_attempts` | rate limit התחברות |

## פונקציות

- `agency_admin_role()` — תפקיד פעיל מהפרופיל.
- `agency_admin_data_lane()` — `env_lane` מהפרופיל (לא JWT).
- `agency_admin_login_check|bump|clear|prune` — rate limit (service_role בלבד).

## RLS

- `anon` — ללא גישה לטבלאות agency_*.
- `authenticated` — גישה רק אם יש פרופיל פעיל; שורות מסוננות לפי `data_lane = agency_admin_data_lane()`.
- `manager` — SELECT בלבד על לידים/היסטוריה ב-lane שלו.
- `admin` — CRUD ב-lane שלו בלבד.
- אין עדכון עצמי לפרופיל (`agency_profiles_no_self_update`).

## Bootstrap מנהל

1. יצירת משתמש ב-Supabase Auth (Dashboard).
2. `INSERT` ל-`agency_admin_profiles` עם `env_lane` מתאים (`prod` או `preview`).
3. מנהל Preview נפרד ממנהל Prod מומלץ — מונע דריסת הרשאות בין סביבות.

## Rollback

להסיר אובייקטים בסדר הפוך: policies → functions → tables (מתועד בראש קובץ SQL).

## התקנה עתידית בפרויקט הקיים (`zdtdypwndphsytdsckto`)

Preview ו-Production **חולקים** אותו פרויקט Supabase. החלת SQL אינה «Preview בלבד» ברמת הפרויקט — הבידוד הוא:

- `env_lane` בפרופיל מנהל (מנהל Preview נפרד ממנהל Prod מומלץ).
- `data_lane` בשורות לידים/היסטוריה + `AGENCY_DATA_LANE` באפליקציה (Preview deployment בלבד לכתיבה).
- `AGENCY_LEADS_STORE=supabase` רק ב-Preview עד אישור פרוד.

**Bootstrap Preview (לאחר אישור SQL):** משתמש Auth ייעודי → `agency_admin_profiles` עם `env_lane='preview'` → בדיקת login רק ב-Preview URL.

**לא נוגעים ב:** `visibility_*`, `public_scan_*`, `article_rating_*`.