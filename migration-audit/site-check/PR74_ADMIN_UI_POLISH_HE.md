# PR #74 — Admin UI Polish (login + dashboard)

## מה שונה ב-UI

- **פונט Heebo** במעטפת `(agency-admin)` — כמו האתר הציבורי.
- **מסך התחברות:** פריסה ממורכזת, רקע gradient עדין, כרטיס SaaS (max ~28rem), לוגו ADWRKS 365, כותרת + תת-כותרת, שדות עם label מעל, inputs גבוהים, focus ring, כפתור gradient מלא רוחב, alerts מעוצבים.
- **דשבורד:** `AdminPageHeader`, פאנל תוכן, KPI cards מעודכנים, empty states עם אייקון/כותרת/CTA (`AdminEmptyState`).
- **Shell:** סיידבר בהיר (לא כהה כבד), active state עם פס מותג, topbar עם שם מסך ומשתמש מעודן, backdrop למובייל.

## קבצים שהשתנו

| קובץ |
|------|
| `web/src/app/(agency-admin)/layout.tsx` |
| `web/src/app/(agency-admin)/admin/login/page.tsx` |
| `web/src/styles/admin-console.css` |
| `web/src/components/admin/AdminLoginForm.tsx` |
| `web/src/components/admin/AdminDashboard.tsx` |
| `web/src/components/admin/AdminShellClient.tsx` |
| `web/src/components/admin/AdminEmptyState.tsx` (חדש) |
| `web/src/components/admin/AdminPageHeader.tsx` (חדש) |
| `web/scripts/qa-pr74-admin-ui-screenshots.mjs` (חדש) |
| `migration-audit/site-check/pr74-admin-ui/*.png` |

## מה לא השתנה

- SQL, Supabase, RLS, Auth, API contracts, env, merge.
- `noindex` on admin — ללא שינוי.
- ללא header/footer ציבורי.

## צילומי מסך

- `migration-audit/site-check/pr74-admin-ui/login-desktop.png`
- `migration-audit/site-check/pr74-admin-ui/login-mobile.png`
- `migration-audit/site-check/pr74-admin-ui/dashboard-desktop.png` — fixture ויזואלי (אותו CSS; ללא session)
- `migration-audit/site-check/pr74-admin-ui/dashboard-mobile.png` — כנ"ל

## הרצת צילומים מחדש

```bash
cd web && QA_BASE_URL=http://127.0.0.1:3010 node scripts/qa-pr74-admin-ui-screenshots.mjs
```