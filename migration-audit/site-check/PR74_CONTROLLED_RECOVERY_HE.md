# PR #74 — דוח Recovery & אימות קל (env_lane)

תאריך: 2026-12-09

## Containers שנעצרו

- `adwrks-qa-next`
- `adwrks-agency-qa-db`
- `adwrks-agency-qa-auth`
- `adwrks-agency-qa-rest`

**נשמרו פעילים:** `adwrks-agency-admin-test` (5436), `adwrks-visibility-budget-test` (5434), `adwrks-public-scan-quota-test` (5435).

פורט 54321: מאזין דרך `com.docker.backend` / `wslrelay` — לא הופעל gateway נפרד לעצירה; אחרי עצירת ה-QA stack אין שירות QA פעיל על הסטאק.

## שינויים שנשמרו

- `env_lane` ב-SQL ובפרופיל; `agency_admin_data_lane()` מקריא מפרופיל (לא JWT).
- `profile-env-lane.ts`, בדיקות יחידה, login/session fail-closed לפי lane.
- הסרת `sync-agency-lane-claim.ts`.
- אין `AGENCY_SUPABASE_ALLOW_LOCAL` / `AGENCY_QA_SKIP_RATE_LIMIT` בקוד אפליקציה.
- סקריפטי QA מקומיים (`docker/`, `agency-admin-qa-*.mjs`, `qa-pr74-admin-*.mjs`) — כלי פיתוח בלבד, לא ב-Vercel.

## בדיקות

| שלב | תוצאה |
|-----|--------|
| SQL audit | OK |
| Unit (admin) | 11/11 |
| RLS PG integration (5436) | OK |
| Typecheck | OK |
| build:docker Node 22.13.1 | OK |
| רגרסיה ציבורית | `qa-pr73-public-tools` על prod — 20/20 OK |

## SQL (לא הוחל בחי)

- `web/supabase/agency-admin-phase-b1.sql`
- `web/supabase/agency-admin-phase-b1-verify.sql`
- `web/supabase/agency-admin-phase-b1-RLS.md`

ללא שינוי ב-`visibility_*`, `public_scan_*`, `article_rating_*`.

## Auth E2E שנותרו

- `qa:pr74-admin-e2e` / visual — דורשים סטאק Auth מקומי מלא או SQL+משתמש Preview בפרויקט הקיים **לאחר אישור**.
- בדיקת session קיים מול שינוי role/disable — E2E בדפדפן, לא ב-PG integration.

## תוכנית התקנה מבוקרת (`zdtdypwndphsytdsckto`)

1. אישור בעלים → הרצת SQL additive בפרויקט **המשותף** Preview+Prod.
2. יצירת משתמש Auth Preview ייעודי + `agency_admin_profiles.env_lane='preview'` (שירות_role).
3. `AGENCY_DATA_LANE=preview`, `AGENCY_LEADS_STORE=supabase` רק ב-Preview Vercel.
4. נתוני לידים פיקטיביים; אין מנהל Prod אמיתי בשלב זה.

**עצירה לפני שלב 1 במחזור זה.**

## חסמים

- SQL לא הוחל.
- Merge לא בוצע.
- Admin Auth E2E מלא לא הושלם.
- PR68 Playwright smoke לא הורץ (דורש שרת מקומי).