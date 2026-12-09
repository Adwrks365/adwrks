# הרשאות ו-Bootstrap — Agency Admin

## תפקידים

| תפקיד | צפייה | עדכון סטטוס/הערות | היסטוריה | דשבורד |
|--------|--------|-------------------|----------|--------|
| `admin` | כן | כן | כן | כן |
| `manager` | כן | **לא** (API מחזיר 403) | כן | כן |

## בידוד lane

- `AGENCY_DATA_LANE=preview` — רק פרופילים עם `env_lane=preview` (או null לפי מדיניות קיימת).
- `AGENCY_DATA_LANE=prod` — רק `env_lane=prod`.
- **אין** להמיר משתמש QA ל-prod בשינוי `env_lane`.

## Bootstrap Preview (קיים)

1. SQL Phase B1 כבר בפרויקט Supabase.
2. משתמשי Auth + `agency_admin_profiles` — ידני ב-Supabase.
3. Vercel Preview: `setup-pr74-preview-env.mjs` (מתוך `web/`, פרויקט adwrks).
4. 20 לידי QA — seed ידני (כבר בוצע); verify: `agency-admin-qa-preview-leads-verify.sql`.

## Manager QA נוסף (אם נדרש)

1. Auth → משתמש חדש עם אימייל ייעודי QA.
2. `agency_admin_profiles`: `role=manager`, `is_active=true`, `env_lane=preview`.
3. לבדוק PATCH `/api/admin/leads/` → 403.

## אסור

- `service_role` בצד לקוח.
- שינוי עצמי של `role`, `env_lane`, `is_active` דרך API חשוף (אין endpoint כזה).