# שחזור סיסמה — מנהלי CRM (Phase B1)

## מצב קוד (לא מפעיל Production)

| משתנה | Preview | Production (מוכן, כבוי) |
|--------|---------|-------------------------|
| `AGENCY_ADMIN_PASSWORD_RECOVERY` | `1` | `1` (נדרש) |
| `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD` | — | **`לא להגדיר עד אישור** — רק כש=`1` נפתח lane prod |
| `AGENCY_DATA_LANE` | `preview` | `prod` |

זרימה: `/admin/forgot-password/` → `POST /api/admin/forgot-password/` → Supabase `resetPasswordForEmail` → `/admin/auth/callback` → `/admin/reset-password/`.

הגנות: הודעה כללית, rate limit, Origins מדויקים (`admin-trusted-origins`), אין open redirect, שליחה **רק** למשתמש עם `agency_admin_profiles` פעיל ב-lane הנוכחי.

## פעולות ידניות — Supabase Auth (Read-only לבדיקה, שינוי רק באישור)

פרויקט: `zdtdypwndphsytdsckto`

1. **Authentication → URL configuration**
   - **Site URL:** `https://adwrks.co.il` (Production)
   - **Redirect URLs (להוסיף לפני הפעלה):**
     - `https://adwrks.co.il/admin/auth/callback`
     - `https://adwrks.co.il/admin/reset-password/`
     - `https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app/admin/auth/callback` (Preview branch)
     - `https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app/admin/reset-password/`
   - אין להוסיף wildcard `*.vercel.app` גלובלי.

2. **SMTP** — להשאיר את הגדרות Supabase/ספק הקיים; **אין** להחליף Resend של האתר הציבורי.

3. **Email template — Reset password** (הצעה לעורך התבנית, לא הוחל ב-Supabase):

**נושא:** איפוס סיסמה — מערכת הניהול ADWRKS 365

**גוף (טקסט):**
```
שלום,

התקבלה בקשה לאיפוס סיסמה למערכת הניהול של ADWRKS 365.

לחצו על הקישור להגדרת סיסמה חדשה (תקף למשך זמן מוגבל):
{{ .ConfirmationURL }}

אם לא ביקשתם איפוס, ניתן להתעלם מהודעה זו.

בברכה,
צוות ADWRKS 365 — סוכנות שיווק דיגיטלי
https://adwrks.co.il
```

4. **מגבלות שליחה** — לבדוק ב-Dashboard (Rate limits / Email) לפני הפעלה בפרוד.

5. **אין לשלוח מייל QA אמיתי** מהסוכן ללא אישור בעלים.

## Preview QA (ללא מייל)

- דף שכחתי סיסמה זמין רק כש-`AGENCY_ADMIN_PASSWORD_RECOVERY=1` + lane preview.
- Production מחזיר 503 עד `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1`.