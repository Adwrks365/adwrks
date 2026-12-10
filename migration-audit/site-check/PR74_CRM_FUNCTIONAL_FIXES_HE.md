# PR #74 — CRM Functional Fixes & Lead Modal

Baseline: `48b6d31`

## שורש תקלת שמירת פנייה

**סיבה:** `assertAdminMutationRequest` דחה בקשות PATCH מ-Preview Vercel — ה-`Origin` (`*.vercel.app`) לא נכלל ב-allowlist (רק `adwrks.co.il` + `VERCEL_URL` בודד), בעוד ה-referer fallback לא נבדק כש-`Origin` קיים.

**תיקון:** אישור `*.vercel.app` + הוספת `VERCEL_BRANCH_URL` ל-allowlist. ללא עקיפת CSRF.

## Remember me

**סיבה:** ב-`createAdminServerClient` ללא אפשרויות login, `setAll` כפה `maxAge: undefined` על refresh — דרס 30 יום.

**תיקון:** cookie סימון `adwrks_admin_remember=1` ב-login; בכל refresh מוחל `maxAge` 30 יום כשהסימון קיים; ב-logout נמחק הסימון.

## הבהוב login

**תיקון:** אחרי הצלחה — `window.location.assign('/admin/')` ללא `router.refresh` וללא שחרור loading לפני ניווט.

## Modal פנייה

`AdminLeadModal` + `AdminWorkspaceProvider` — טבלה ודשבורד; עמוד `/admin/leads/[id]` נשאר לקישור ישיר.