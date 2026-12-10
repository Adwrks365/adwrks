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
- `npm run typecheck` — **עבר** על `fbc40c8` (2026-12-09)
- `npm run qa:pr74-admin-e2e` — נכשל על `wrong_password_401` (אין stack מקומי על `:3011`; או rate-limit / כיוון `QA_BASE_URL` — לא מחליף QA ידני ב-Preview)
- צילומי מסך: `node scripts/qa-pr74-admin-ui-screenshots.mjs` (ללא auth) / `npm run qa:pr74-admin-visual` (דורש `.env.agency-qa.local` + stack)

---

## מסירה סופית (ממתין לאישור בעלים)

| פריט | ערך |
|------|-----|
| **Commit SHA** | `fbc40c863d5c837439498d90c5093f081745b98b` (`fbc40c8`) |
| **Baseline** | `213e4b8` |
| **PR** | [#74](https://github.com/Adwrks365/adwrks/pull/74) — `feat/phase-b1-admin-foundation` |
| **Preview Ready** | כן — Vercel **adwrks**: [Preview](https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app) (Deployment Protection — התחברות Vercel לפני גישה) |
| **כניסה לקונסול** | `https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app/admin/login/` |
| **Merge** | לא בוצע (לפי הנחיה) |

### אימות Remember me / Logout (קוד)
- **Remember me**: `rememberMe` ב-`POST /api/admin/login/` → `createAdminServerClient({ cookieMaxAgeSec: 30d })`; ללא סימון — session cookies בלבד; ללא סיסמה ב-localStorage.
- **Logout**: `POST /api/admin/logout/` → `signOut`, הפניה ל-`/admin/login/?logged_out=1`, `Cache-Control: no-store`.

### סטטוס שחזור סיסמה
- **קוד**: מוכן ומבודד Preview (`AGENCY_ADMIN_PASSWORD_RECOVERY=1` + `AGENCY_DATA_LANE=preview`).
- **E2E מייל**: **לא הופעל** — חסרים Redirect URLs, SMTP/תבנית, ומשתנה הסביבה למעלה. ב-Preview ללא ההגדרות — UI מציין שהשירות לא זמין.

### מטריצת QA

| בדיקה | סטטוס |
|--------|--------|
| Typecheck | עבר |
| Login / UI / Dashboard / Leads (קוד + deploy) | ב-Preview — **ידני (בעלים)** אחרי SSO Vercel |
| Remember me / Session / Logout / Back button | **ידני** |
| Change password (משתמש QA) | **ידני** |
| CSRF / Rate limit / Manager read-only | **ידני** או `qa:pr74-admin-e2e` עם stack מקומי |
| שחזור סיסמה E2E | **חסום** עד הגדרות Supabase + env |
| RTL / מובייל / Console / a11y | **ידני** ב-Preview |
| Dashboard עם לידי בדיקה | **ידני** לאחר אישור הכנסת נתונים פיקטיביים ל-lane preview |

### חסמים שנותרו
1. אישור סופי של בעלים לפני merge.
2. הגדרת שחזור סיסמה (אם נדרש): Redirect URLs, SMTP, `AGENCY_ADMIN_PASSWORD_RECOVERY=1` על branch Preview בלבד.
3. צילומי מסך מעודכנים לאחר QA מחובר — `migration-audit/site-check/pr74-admin-ui/` או `screenshots-pr74-logged-in/`.
4. בדיקת KPI עם נתונים — רק אחרי הכנסת לידים ל-preview (אין fixture באפליקציה החיה).