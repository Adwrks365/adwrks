# PR #74 — סגירת חסמי פרסום (רגרסיה + לידים)

## 1. Commit SHA
*(מתעדכן ב-push)*

## 2. Preview Ready
Vercel **Deployment Protection** פעיל — בדיקות HTML/API חיצוניות ל-Preview מחזירות דף «Login – Vercel» (לא תקלת אתר). רגרסיה ציבורית רצה מול **שרת production מקומי** (Docker Node 22, פורט `3458`).

## 3. שורש כישלונות הרגרסיה (לעומת דוח קודם)

| תסמין | שורש | תיקון |
|--------|------|--------|
| 404→200 על נתיב לא קיים ב-Preview | **Vercel Deployment Protection** (לא soft 404) | `qa-fetch-guard.mjs`; רגרסיה מקומית |
| `public-tools` / `hreflang` / רכיבים «חסרים» ב-Preview | אותו דף SSO + RSC | ריצה מקומית — **PASS** |
| sitemap «חסר» | בדיקה חיפשה `כלים-בדיקה` במקום **`כלי-בדיקה`** | תיקון assertion ב-`qa-pr73-preview-smoke.mjs` |
| `/api/admin/*` → 404 בשרת QA | middleware: נתיב admin בלי Supabase env נפל ל-**fast 404** | **תיקון באג** — passthrough `NextResponse.next()` |
| Google Tags E2E נכשל | `GoogleTags` לא נכלל ב-build כש-`VERCEL_ENV` חסר ב-build time | `VERCEL_ENV=production` ב-docker **build** ו-**serve** |
| Wave2 security/API | SSRF fetch מקונטייןר ל-`127.0.0.1:3458` נכשל | `QA_LOOPBACK_ORIGIN=http://127.0.0.1:3000` |

**השוואה ל-main:** `https://adwrks.co.il/this-route-does-not-exist-qa-404/` → **404** (תקין).

## 4. תוצאות רגרסיה (מקומי, Node 22, `QA_BASE_URL=http://127.0.0.1:3458`)

| בדיקה | סטטוס |
|--------|--------|
| Production build Docker | **PASS** |
| `qa-pr73-preview-smoke.mjs` | **PASS** |
| `qa-pr73-public-tools.mjs` | **PASS** |
| `qa-pr73-hub-filter.mjs` | **PASS** |
| `qa-pr76-console.mjs` | **PASS** |
| `qa-wave2-security.mjs` (+ `QA_LOOPBACK_ORIGIN`) | **PASS** |
| `qa-wave2-scan-api.mjs` (+ loopback; אחרי restart) | **PASS** |
| `public-wave2-scan-pg.integration.mjs` (AUTO_DOCKER) | **PASS** |
| `visibility-budget-pg.integration.mjs` (AUTO_DOCKER) | **PASS** |
| `qa-pr68-site-check-smoke.mjs` | **PASS** |
| PR68 Focus SEO | **PASS** (בתוך preview-smoke `site-check-seo`) |
| `qa-google-tags-queue.mts` | **PASS** |
| `qa-google-tags-e2e.mjs` | **PASS** (אחרי `VERCEL_ENV` ב-build) |
| `qa-legacy-contact-blocks-regression.mjs` | **PASS** |
| `qa-pr76-visual-full.mjs` | **NOT RUN** (זמן; אופציונלי) |
| רגרסיה ישירה על Preview ללא SSO | **BLOCKED** (Deployment Protection — לא מבוטל) |

## 5. שמירת לידים (בפועל)

| בדיקה | סטטוס |
|--------|--------|
| `scripts/contact-leads-persist.integration.mjs` | **PASS** |
| טופס דוח נראות → CRM (`visibility-report-email`) | **PASS** (קוד + idempotency לפי `checkId`) |
| Mock מלא Resend+Supabase ב-contact route | **PARTIAL** — store gate + מיפוי; `after()` לא נבדק בנפרד |

## 6. טופס דוח נראות במייל — החלטה

- **מחובר ל-CRM** אחרי שליחת דוח מוצלחת; `phone=""` (ללא מספר מומצא).
- סיווג: **בקשת דוח נראות**, לא הצעת מחיר.
- **לא נדרש שינוי SQL** (`phone text not null` מאפשר מחרוזת ריקה).
- ללא שמירת תוכן סריקה מלא בליד.

## 7. שחזור סיסמה

| פריט | סטטוס |
|------|--------|
| קוד + Preview flag | **PASS** |
| מייל אמיתי / E2E | **NOT RUN** (אין שליחה ללא אישור) |
| `audit-supabase-auth-readonly.mjs` | **PASS** (read-only) |

**מה מוגדר ב-Supabase (API, ללא secrets):** `site_url` = `http://localhost:3000`, `uri_allow_list` ריק, SMTP custom לא מוגדר (`smtp_host_set: false`), `external_email_enabled: true`. **נדרש בעלים:** עדכון Site URL ל-`https://adwrks.co.il`, הוספת Redirect URLs (ראה `PR74_PASSWORD_RECOVERY_RUNBOOK_HE.md`), תבנית מייל, ואז `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1`.

## 8. Auth אוטומטי (ללא סיסמת מנהל)

| בדיקה | סטטוס |
|--------|--------|
| `admin-api-unauth.mjs` | **PASS** (401) |
| Unit CSRF / recovery / cookies | **PASS** |

## 9. Manager QA — יצירה ובדיקות

1. Supabase Auth → משתמש חדש (אימייל QA).
2. `agency_admin_profiles`: `role=manager`, `is_active=true`, `env_lane=preview`.
3. התחברות ב-Preview (אותה URL).
4. צפייה בלידים — **מותר**; PATCH סטטוס/הערות — **403**; UI עריכה — חסום.

## 10. פעולות ידניות — בעלים בלבד

1. Remember me (דפדפן, אותה כתובת Preview).
2. UAT CRM על 20 לידי QA.
3. Supabase Auth URL + Redirects + תבנית מייל איפוס.
4. מנהל Production נפרד + `env_lane=prod`.
5. הפעלת `AGENCY_LEADS_STORE` / `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD` בפרוד — רק אחרי GO.

## 11. חסמים שנותרו

- Deployment Protection על Preview (חוסם אוטומציה חיצונית).
- Remember me לא אומת ידנית.
- GO לפרסום ניהול בפרוד.

## 12. GO / NO-GO

**NO-GO** לפרסום Production (מנהל + recovery prod + UAT CRM + Remember me).  
**GO** להמשך UAT על Preview ולמיזוג טכני לאחר אישור בעלים.