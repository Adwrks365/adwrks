# Manager QA — צ'קליסט בעלים (Preview בלבד)

**אין ליצור את המשתמש בלי אישור מפורש.** לאחר אישור, בצעו ב-Supabase פרויקט `zdtdypwndphsytdsckto` בלבד.

## 1. משתמש Auth זמני

1. [Authentication → Users](https://supabase.com/dashboard/project/zdtdypwndphsytdsckto/auth/users) → **Add user** → אימייל ייעודי (למשל `manager-qa-preview+YYYYMMDD@adwrks.test`), סיסמה חזקה חד-פעמית.
2. העתיקו את **User UUID**.

## 2. פרופיל manager (preview)

ב-SQL Editor (Preview / פרויקט QA — **לא** prod lane ל-UAT):

```sql
insert into public.agency_admin_profiles (user_id, role, display_name, is_active, env_lane)
values (
  '<USER_UUID>',
  'manager',
  'Manager QA Preview',
  true,
  'preview'
)
on conflict (user_id) do update
  set role = excluded.role,
      is_active = excluded.is_active,
      env_lane = excluded.env_lane;
```

## 3. אימות פעילות

```sql
select user_id, role, is_active, env_lane
from public.agency_admin_profiles
where user_id = '<USER_UUID>';
```

צפוי: `manager`, `is_active = true`, `env_lane = preview`.

## 4. בדיקות ב-Preview (דפדפן)

פתחו URL Preview של PR #74 (עם Deployment Protection — התחברות מורשית).

| בדיקה | צפוי |
|--------|------|
| התחברות עם המשתמש | כניסה ל-`/admin/` |
| רשימת לידים | תצוגה בלבד |
| ניסיון עריכת סטטוס ב-UI | חסום / ללא שמירה |
| `PATCH /api/admin/leads/` עם session (כלי dev) | **403** |
| לידים עם `data_lane = prod` | **לא** מופיעים ב-Preview |

## 5. בידוד prod

ודאו שאין פרופיל QA עם `env_lane = prod` לאותו משתמש.

## 6. השבתה אחרי QA

```sql
update public.agency_admin_profiles
set is_active = false
where user_id = '<USER_UUID>';
```

אופציונלי: מחיקת משתמש Auth דרך Dashboard.

**אין למחוק את 20 לידי QA הקיימים.**