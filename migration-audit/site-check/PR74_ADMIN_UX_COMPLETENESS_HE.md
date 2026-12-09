# PR #74 — Admin UX Completeness & Account Management

Baseline: `213e4b8`

## פונקציות שנוספו

### התחברות
- הצגה/הסתרת סיסמה (SVG)
- «זכור אותי» — `maxAge` 30 יום על cookies Supabase ב-login; ללא סימון — session cookie
- קישור «שכחתי סיסמה» (כש-recovery מופעל)
- לוגו `/wp-content/uploads/adwrks-logo.png`
- הודעות שגיאה בעברית, spinner, מניעת double-submit
- autocomplete, Enter, focus states

### שחזור סיסמה
- `/admin/forgot-password/`, `/admin/reset-password/`, `/admin/auth/callback/`
- API `POST /api/admin/forgot-password/` — הודעה כללית, rate limit
- **מופעל רק כאשר** `AGENCY_ADMIN_PASSWORD_RECOVERY=1` **ו-**`AGENCY_DATA_LANE=preview`
- ללא הגדרה — UI מציג שהשירות לא זמין (לא מדמה שליחה)

### חשבון והתנתקות
- תפריט משתמש ב-header (פרופיל, שינוי סיסמה, logout)
- logout ב-sidebar + הודעה אחרי logout
- `/admin/account/`, `/admin/account/password/`
- API `GET /api/admin/account`, `POST /api/admin/change-password` (CSRF)

### דשבורד
- KPI תמיד (0 כשאין נתונים)
- סינון תאריכים, מגמה, התפלגות סטטוס/מקור, טבלת אחרונות

### לידים / מעטפת
- סינון עם labels, חיפוש עם אייקון, איפוס, empty states מבודדים
- סיידבר עם אייקונים, תג Preview, לוגו

## פעולות ידניות (בעלים)

### שחזור סיסמה (לפני הפעלה)
1. Supabase Dashboard → Authentication → URL Configuration: להוסיף  
   `https://<preview-host>/admin/reset-password/`  
   ו-`https://<preview-host>/admin/auth/callback/`
2. SMTP / תבנית מייל recovery (אם לא מוגדר)
3. Vercel Preview branch `feat/phase-b1-admin-foundation`:  
   `AGENCY_ADMIN_PASSWORD_RECOVERY=1`

### QA עם משתמש Preview
- בדיקות change-password / recovery עם משתמש QA ייעודי (לא בקוד)

## Remember me / Logout
- Remember: cookies auth עם `maxAge` 30d בעת login; אין localStorage לסיסמה
- Logout: `signOut` + redirect + `Cache-Control: no-store`

## לא השתנה
- SQL, RLS, Auth גלובלי ב-Supabase, Production env, merge

## QA אוטומטי מקומי
- `npm run typecheck` — נדרש אחרי commit
- בדיקות Preview ידניות — לאחר deploy