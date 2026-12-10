# PR #74 — Phase B1 Production Closeout (מסירה סופית)

**ענף:** `feat/phase-b1-admin-foundation`  
**PR:** https://github.com/Adwrks365/adwrks/pull/74  
**Baseline:** `a0da734` · **Production (אתר):** https://adwrks.co.il  
**Supabase:** `zdtdypwndphsytdsckto` · **Vercel:** `adwrks/adwrks` · `prj_Dire1pDrvlntJZUJ2mSko54FxnYY`

---

## 0. פעולות בעלים — הושלמו (לפני פרסום)

| פעולה | סטטוס |
|--------|--------|
| אימות 20 לידי QA → Cleanup → `deleted_lane_check=0` | **OWNER DONE** |
| `qa_idempotency_keys_remaining=0` | **OWNER DONE** |
| Admin Production (Auth + `agency_admin_profiles`) | **OWNER DONE** |
| חשבון Preview נשאר `env_lane=preview` | **OWNER DONE** |
| ללא משתמשים/Manager נוספים | **OWNER DONE** |

**Production Admin (מזהים ציבוריים בלבד):**

- Email: `info@adwrks.co.il`
- User ID: `d6edcfde-b9bd-470b-b876-7ab1cfad8987`
- `role=admin` · `is_active=true` · `env_lane=prod` · display: ADWRKS 365

---

## 1. Commit SHA סופי

**`b6953416b76a2ba87807990d02a9d49f70dcabaa`** (pre-release audits + Vercel prod env scripts + עדכון closeout)

---

## 2. Preview Ready & GitHub Checks

| בדיקה | סטטוס |
|--------|--------|
| `mergeable` מול `main` | **PASS** (`CLEAN`) |
| `gh pr checks 74` (Vercel adwrks + Preview Comments) | **PASS** (לאחר push `e23defc`) |
| Conflicts מול main | **אין** |

---

## 3. Owner UAT (Preview) — מעודכן

**מקור:** אישור בעל האתר (10.12.2025).

| בדיקה | סטטוס |
|--------|--------|
| התחברות | **OWNER UAT PASS** |
| התנתקות | **OWNER UAT PASS** |
| זכירת אימייל (אחרי Logout) | **OWNER UAT PASS** |
| זכירת מצב «זכור אותי» | **OWNER UAT PASS** |
| שמירת סיסמה ב-Chrome Password Manager | **OWNER UAT PASS** (לאחר הגדרות Chrome) |
| שחזור סיסמה (מייל Resend, איפוס, התחברות) | **OWNER UAT PASS** |
| חיפוש / סינון פניות | **OWNER UAT PASS** |
| פתיחת modal פרטי פנייה | **OWNER UAT PASS** |
| שינוי סטטוס + הערות + שמירה אחרי רענון | **OWNER UAT PASS** |
| Session אחרי **סגירת דפדפן** (ללא Logout) | **NOT RUN** — לא אומת בנפרד; לא מסומן PASS |

**לא בוצעו תיקונים נוספים** לזכירת סיסמה / Chrome.

---

## 4. החלטת בעלים — Manager

| נושא | החלטה |
|------|--------|
| משתמשי Manager בפרודקשן | **לא מופעלים** בשלב זה — רק בעלים כ־**Admin** |
| תשתית `role=manager` | **נשמרת** (RLS, API, UI read-only) — **ללא מחיקה** |
| יצירת Manager ב-DB חי | **לא בוצע** (חסום במפורש) |

### אימות הרשאות (ללא Manager אמיתי ב-Supabase)

| בדיקה | סטטוס |
|--------|--------|
| PostgreSQL מבודד (`agency-admin-pg.integration.mjs`) — admin read/write, manager read-only, lane isolation, אין שינוי role/lane עצמי | **PASS** |
| API: `PATCH` לידים דורש `session.role === 'admin'` + CSRF | **PASS** (קוד) |
| E2E עם משתמש Manager אמיתי | **NOT RUN** |

---

## 5. אימות Supabase — Recovery RPC (read-only)

**גרסת RPC בפרויקט:** לפי בעלים — מותקן מ־`ea0a985` (עובד ב-Preview).

| בדיקה | תוצאה |
|--------|--------|
| פונקציה קיימת | **PASS** (`agency_admin_recovery_eligible_by_email`) |
| `SECURITY DEFINER` | **PASS** (`prosecdef: true`) |
| `search_path` | **PASS** (`search_path=""`) |
| `EXECUTE` ל־`service_role` | **PASS** |
| `EXECUTE` ל־`anon` / `authenticated` | **PASS** (שניהם `false`) |
| RPC probe (אימייל מזויף) | **PASS** (`audit-recovery-preview-readonly.mjs`) |
| פרופיל Preview פעיל (`env_lane=preview`, active) | **PASS** (`preview_active_profiles: 1`) |
| `service_role` SELECT על `agency_admin_profiles` | **42501** (צפוי) — recovery דרך RPC בלבד |
| 20 לידי QA נותרו | **PASS** (`qa_keys: 0` — לאחר cleanup בעלים) |
| Admin פעיל prod + preview (אחד כל lane) | **PASS** (`pre-release audit`) |
| התאמת UUID prod ל-Auth | **PASS** (`ok: 1`) |
| `auth_site_url` | **PASS** (`https://adwrks.co.il`) |
| SMTP / מייל חיצוני | **PASS** (`external_email_enabled: true`) |
| Redirect URLs (4) | **PASS** (כולל `adwrks.co.il` + branch preview) |
| שינוי RLS / SQL | **לא בוצע** |

סקריפט: `web/scripts/audit-pre-release-readonly-remote.mjs` → `PRE_RELEASE_READONLY_AUDIT_OK`

---

## 6. ניקוי לידי QA

| בדיקה | סטטוס |
|--------|--------|
| Cleanup לפי 20 `lead_id` + `data_lane=preview` | **OWNER DONE** |
| אימות read-only אחרי ניקוי | **PASS** (`qa_keys: 0`) |

קישורי GitHub (HEAD סופי):

1. **Verify לפני ניקוי:** `web/supabase/agency-admin-qa-preview-leads-verify-before-cleanup.sql`  
2. **Cleanup:** `web/supabase/agency-admin-qa-preview-leads-cleanup.sql`  
3. **Verify אחרי ניקוי:** `web/supabase/agency-admin-qa-preview-leads-verify-after-cleanup.sql`

---

## 7. Admin Production — הושלם

| בדיקה | סטטוס |
|--------|--------|
| Auth user `info@adwrks.co.il` + UUID `d6edcfde-…` | **OWNER DONE** |
| פרופיל `prod` / admin / active | **PASS** (read-only audit) |
| Preview admin נשאר | **PASS** (1 per lane) |
| Manager | **לא נוצר** |

---

## 8. משתני Production ב-Vercel — הוגדרו

**Project ID:** `prj_Dire1pDrvlntJZUJ2mSko54FxnYY` · סקריפט: `apply-pr74-production-env.mjs`

| Variable | Production |
|----------|------------|
| `AGENCY_DATA_LANE` | מוגדר |
| `AGENCY_LEADS_STORE` | מוגדר |
| `AGENCY_ADMIN_PASSWORD_RECOVERY` | מוגדר |
| `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD` | מוגדר |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | מוגדר |
| `SUPABASE_URL` / `SUPABASE_SECRET_KEY` | קיימים (לא שונו) |
| Mock/E2E flags | לא מוגדרים — **PASS** |

Preview env — **ללא שינוי**. ערכים **לא** מתועדים בדוח.

---

## 9. שחזור סיסמה בפרודקשן — מוכנות

| רכיב | סטטוס |
|------|--------|
| Supabase (Site URL, Redirects, SMTP, תבנית) | **OWNER** |
| Recovery RPC | **PASS** |
| Preview UAT | **OWNER UAT PASS** |
| Vercel `AGENCY_ADMIN_PASSWORD_RECOVERY*` + `_PROD` | **מוגדר** — יחול ב-deploy הבא |
| UAT prod אחרי deploy | **בעלים** — איפוס מבוקר אחד |

---

## 10. אבטחה — נושאים שלא אומתו ב-UAT

| נושא | סטטוס |
|------|--------|
| CSRF (unit + מדיניות origins) | **PASS** (12 tests) |
| Cookie policy session / remember 30d | **PASS** (unit) |
| Session refresh (middleware + `admin-session-middleware`) | **PASS** (קוד; לא רגרסיה ידנית בסבב זה) |
| Logout + `Cache-Control: no-store` | **PASS** (קוד) |
| גישה ל־API ללא סשן | **PASS** (קוד — redirect/401) |
| Rate limit login | **PASS** (`login-rate-limit-pg.integration.mjs`) |
| Lane isolation | **PASS** (PG + unit) |
| אין secrets בלקוח (רק anon key) | **PASS** (קוד) |
| BFCache / כפתור Back אחרי Logout | **NOT RUN** (ידני) |
| Session אחרי סגירת דפדפן | **NOT RUN** |

**לא שונה** מנגנון התחברות / Auth / RPC.

---

## 11. Build ורגרסיה (קומיט סופי)

| בדיקה | סטטוס |
|--------|--------|
| `npm run typecheck` | **PASS** |
| Admin PG + Recovery RPC PG | **PASS** |
| Unit admin security (12) + login-remember + chart labels | **PASS** |
| `contact-api-leads.e2e` + visibility lead (מוקים) | **PASS** (Node 22 Docker) |
| `contact-leads-persist.integration` | **PASS** (Docker) |
| `login-rate-limit-pg.integration` | **PASS** |
| `qa-pr68-site-check-smoke` | **PASS** |
| Production build Docker Node 22 | **PASS** (`PRODUCTION_BUILD_DOCKER_OK`, pre-merge) |
| Contact + visibility CRM E2E (mocks, Docker 22) | **PASS** |
| PR68 site-check smoke | **PASS** |
| `audit-pre-release-readonly-remote.mjs` | **PASS** |

שינויים מאז רגרסיה 12/12: בעיקר admin login UX, תוויות דשבורד, תיעוד — **ללא** שינוי API ציבורי מכוון.

---

## 12. תוכנית Merge ופרסום (בעלים)

1. סיום UAT אופציונלי: Session אחרי סגירת דפדפן (אותה כתובת Preview).  
2. **Verify** → **Cleanup** → **Verify after** ל־20 לידי QA (ידני).  
3. יצירת **Admin prod** נפרד (אימייל חדש + פרופיל `env_lane=prod`).  
4. אימות read-only לפרופיל prod.  
5. הגדרת משתני **Production** ב-Vercel (`AGENCY_*`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).  
6. **Merge PR #74** לאחר אישור מפורש.  
7. אימות Vercel Production deployment **Ready**.  
8. `https://adwrks.co.il/admin/` — login Admin prod.  
9. שחזור סיסמה prod רק אחרי `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1` + UAT.  
10. פנייה מבוקרת מטופס (אחרי אישור + מודעות למדידה).  
11. בדיקת טפסים / מייל / מדידה לא נפגעו.

---

## 13. Rollback

| תרחיש | פעולה |
|--------|--------|
| CRM לא זמין אחרי deploy | טפסי אתר ממשיכים לשלוח **מייל** (`/api/contact/` לפני CRM); לא לכבות Resend |
| Admin שבור | Revert commit ב-Vercel / redeploy קודם מ־`main` |
| שחזור סיסמה שולח מיילים לא רצויים | כבות `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD` (או `_RECOVERY`) ב-Vercel; RPC נשאר |
| נתונים שגויים בלידים | שחזור מגיבוי Supabase point-in-time (מחוץ לסקופ PR) |
| RPC בעייתי | `agency-admin-recovery-eligibility-rpc-rollback.sql` (בעלים בלבד) |

---

## 14. חסמים שנותרו

| חסם | סטטוס |
|-----|--------|
| QA cleanup + Admin prod + Vercel Production env | **סגור** (בעלים + סוכן) |
| **Merge PR #74** | **בוצע** — ראה §16 |
| Deploy Production + `/admin/` עם קוד חדש | **בוצע** — ראה §16 |
| UAT prod: login `info@adwrks.co.il` | **בעלים** אחרי deploy |
| UAT prod: שחזור סיסמה | **בעלים** אחרי deploy |
| פנייה אמיתית / המרה GA4 | **אישור נפרד** — לא בסבב זה |
| Session אחרי סגירת דפדפן | **NOT RUN** |

---

## 15. החלטה GO / NO-GO (לפני Merge)

| | |
|--|--|
| **Supabase readiness** | **GO** |
| **Vercel Production env readiness** | **GO** (יחול ב-deploy הבא) |
| **קוד + בדיקות + Preview** | **GO** |
| **Merge ל-main** | **בוצע** 10.12.2025 |
| **פרסום Production (קוד + env)** | **בוצע** — UAT בעלים §16 |

### אחרי אישור Merge (תוכנית קצרה)

1. Merge PR #74 → `main`.  
2. אימות Vercel Production **Ready** ו-`adwrks.co.il` על הגרסה החדשה.  
3. `/admin/login/` · `/admin/` · API ללא סשן → 401; `noindex` / `no-store`.  
4. בעלים: התחברות `info@adwrks.co.il`.  
5. שחזור סיסמה prod (מבוקר).  
6. אתר ציבורי + טפסים + מייל — smoke; פנייה אמיתית רק באישור נפרד.  
7. Rollback: revert deploy ב-Vercel; CRM כשל לא חוסם מייל טפסים.

**Phase B2 / Wave 3:** לא התחיל.

---

## 16. פרסום Production — בוצע (10.12.2025)

### Merge & Deploy

| פריט | ערך |
|------|-----|
| PR #74 | **Merged** |
| Approved feature HEAD | `2a4c6a74f6584ebb2d10541dd6eb9c437a4d7bda` |
| **Merge SHA (`main`)** | `94dde48745d92a5c3db19bdbcf5876c657a095df` |
| Vercel Production deployment | **`dpl_752ipddDoVaK7csQbYFcEDkznTjA`** |
| Vercel URL (build) | `adwrks-9vv4kz1su-adwrks.vercel.app` |
| Production status | **Ready** |
| Deploy כפול | **לא** — רק auto-deploy מ-merge |

### אימות מערכת ניהול (HTTP — ללא סיסמה)

| בדיקה | סטטוס |
|--------|--------|
| `/admin/` → `/admin/login/` | **PASS** |
| `/admin/login/` | **PASS** |
| `/admin/forgot-password/` (recovery מופעל) | **PASS** |
| `/api/admin/dashboard/` ללא סשן → 401 | **PASS** |
| `x-robots-tag: noindex` | **PASS** |
| Logout `Cache-Control: no-store` | **PASS** |
| QA ב-Supabase (`qa-pr74-preview-%`) | **PASS** (`0`) |

### Smoke אתר ציבורי (`qa-pr74-prod-post-release-smoke.mjs`)

| אזור | סטטוס |
|------|--------|
| דף הבית HE/EN | **PASS** |
| שירותים / hub / כלי בדיקה / בדיקת-אתר / contact | **PASS** |
| קמפיין `?focus=seo` | **PASS** |
| sitemap + canonical + hreflang | **PASS** |
| 404 למסלול פיקטיבי | **PASS** |
| GA4/GTM בטעינה סטטית בלבד | **NOT RUN** (נטען דרך `GoogleTags` אחרי consent — לא אומת בדפדפן) |
| טופס יצירת קשר (שליחה) | **לא בוצע** (לפי הנחיה) |

### CRM & בעלים — ממתין ידני

| בדיקה | סטטוס |
|--------|--------|
| התחברות Production `info@adwrks.co.il` | **NOT RUN** — בעלים |
| שחזור סיסמה Production | **NOT RUN** — בעלים |
| קליטת פנייה חיה | **NOT RUN** — אישור נפרד |
| Session אחרי סגירת דפדפן | **NOT RUN** |

### Phase B1

**סטטוס:** מערכת הניהול **פורסמה** ב-`https://adwrks.co.il/admin/`. CRM בפרודקשן — ראה §17 (חסם הרשאות `service_role` על `agency_leads`).

---

## 17. אימות סופי Phase B1 — Production (10.12.2025, אחרי UAT בעלים)

### Owner UAT Production (מדווח בעלים)

| בדיקה | סטטוס |
|--------|--------|
| התחברות בפרודקשן | **OWNER UAT PASS** |
| דשבורד נקי מנתוני QA | **OWNER UAT PASS** |
| זכור אותי אחרי סגירת דפדפן | **OWNER UAT PASS** |
| חסימת גישה אחרי התנתקות | **OWNER UAT PASS** |
| שחזור סיסמה בפרודקשן | **OWNER UAT PASS** |

### 17.1 Contact Production E2E — **FAIL** (CRM)

**שיטה:** `POST https://adwrks.co.il/api/contact/` בלבד (ללא דפדפן → **לא** `lead_submit` / המרות GA4). סקריפט: `web/scripts/qa-pr74-prod-contact-live.mjs`.

| רכיב | סטטוס | פרטים |
|------|--------|--------|
| Contact API | **PASS** | `200` · `ok: true` |
| Resend (מסלול מייל) | **PASS** (מסלול) | תשובת API רק אחרי `sendContactFormEmail` מוצלח — **לא** נבדק inbox ידנית בסבב זה |
| `after()` ב-Vercel | **PASS** | לוג Production: `persist_supabase_error` (לא נקטע לפני ניסיון CRM) |
| שמירה ב-`agency_leads` | **FAIL** | `42501` · `permission denied for table agency_leads` |
| `data_lane=prod` / סטטוס `new` / מקור | **NOT CREATED** | אין שורה ב-DB |
| כפילויות | **N/A** | `total agency_leads = 0` |
| הצגה ב-CRM | **FAIL** | ללא `lead_id` |
| המרות GA4 / Google Ads | **לא נשלחו** | אין דפדפן / אין `en=conversion` |

**פניות בדיקה שנשלחו (מייל ליעד קיים בלבד):**

| # | שעה (UTC) | טלפון | אימייל | idempotency (12 תווים) |
|---|-----------|--------|--------|-------------------------|
| 1 | `2026-12-10T13:27:03Z` | `0509223027` | `qa-phase-b1-20261210132703@adwrks.test` | `4eb432b94be6` |
| 2 | `2026-12-10T13:29:14Z` | `0509354220` | `qa-phase-b1-20261210132914@adwrks.test` | `109f8bf32561` |

**שם הודעה:** `[QA] בדיקת מערכת ניהול ADWRKS` (בשני המקרים).

**מזהה ליד לניקוי:** **אין** — ה-upsert נכשל; **לא** למחוק שורות שלא נוצרו.

**שורש תקלה (מוכח):**

- Vercel log: `[agency-leads] persist_supabase_error { code: '42501', message: 'permission denied for table agency_leads', lane: 'prod' }`.
- Read-only Postgres: `has_table_privilege('service_role', 'public.agency_leads', insert) = false` (גם select/update).
- הסכימה ב-`agency-admin-phase-b1.sql` מעניקה `GRANT` ל-`authenticated` בלבד; נתיב שמירת לידים משתמש ב-`createAdminServiceClient()` (**service role**).

**תיקון מוצע (מחוץ לסקופ סבב זה — דורש אישור בעלים ל-SQL):** `GRANT SELECT, INSERT, UPDATE ON public.agency_leads TO service_role` (+ בדיקת `agency_check_runs` אם רלוונטי), לאחר מכן **פניית בדיקה אחת** חוזרת ואימות CRM.

### 17.2 Google Ads & GA4 (דפדפן חי)

**שיטה:** `web/scripts/qa-pr74-prod-google-tags-live.mjs` — חסימת `g/collect` ו-`pagead` ב-Playwright (204), ללא שליחת טופס.

| בדיקה | סטטוס |
|--------|--------|
| GA4 `G-T4TE22LLC1` ב-`google_tag_manager` | **PASS** (`/`, `/seo/`, `/בדיקת-אתר/?focus=seo`) |
| Google Ads `AW-11221673873` | **PASS** |
| `gtag` + `dataLayer` | **PASS** (`typeof gtag === 'function'`, `dataLayerLen: 6`) |
| תג יחיד `data-google-tags="gtag-js"` | **PASS** (1 לדף) |
| `ads_pageview` / Ads ב-layer | **PASS** |
| הסכמה / טעינה מדורגת | **PASS** (תגים אחרי scroll/wait — כצפוי ל-`GoogleTags`) |
| שגיאות Console למדידה | **PASS** (אין) |
| `/admin/login/` — ללא תגי פרסום ציבוריים | **PASS** (`publicGtag: 0`, אין `gtag`) |
| המרות / `lead_submit` בבקשות שנחסמו | **PASS** (`conversion: 0`) |

### 17.3 המלצה לסגירת Phase B1

| | |
|--|--|
| מערכת ניהול + Auth + UAT בעלים | **מוכן** |
| מייל טפסים (Resend) | **עובד** |
| CRM לידים מטופס באתר החי | **חסום** — הרשאות `service_role` על `agency_leads` |
| מדידה ציבורית (GA4/Ads) | **אומת** — ללא המרות בבדיקה |

**החלטה (היסטורי — לפני §18):** **NO-GO** עד hotfix הרשאות — **סגור ב-§18**.

---

## 18. Phase B1 — סגירה סופית (10.12.2025, אחרי PR #79 + GRANT)

### PR #79 — CRM `service_role` GRANT

| פריט | ערך |
|------|-----|
| PR | https://github.com/Adwrks365/adwrks/pull/79 |
| תיקון | `GRANT SELECT, INSERT, UPDATE ON public.agency_leads TO service_role` (ידני בפרוד) |
| קבצים | `agency-admin-phase-b1-service-role-leads-grant.sql` (+ verify / rollback / audit) |
| RLS / Auth / Recovery RPC | **ללא שינוי** |
| Redeploy יזום | **לא נדרש** ל-GRANT |

### אימות הרשאות בפרודקשן (read-only, אחרי GRANT)

| בדיקה | סטטוס |
|--------|--------|
| `service_role` select/insert/update על `agency_leads` | **PASS** |
| `service_role` delete על `agency_leads` | **PASS** (false) |
| `service_role` truncate על `agency_leads` | **true** (מצב Supabase ברירת מחדל לבעלות טבלה — **אין שימוש בקוד**; אופציונלי `REVOKE TRUNCATE` בעתיד באישור נפרד) |
| `anon` על `agency_leads` | **PASS** (כל הפעולות false) |
| `authenticated` | **ללא שינוי** (select/insert/update, לא delete) |
| RLS על `agency_leads` | **PASS** (פעיל) |
| Login RPC + Recovery RPC ל-`service_role` | **PASS** (execute) |

### Contact Production E2E — **PASS**

**שיטה:** `POST /api/contact/` בלבד · טלפון QA קבוע `0500000199` · ללא המרות.

| רכיב | סטטוס |
|------|--------|
| Contact API | **PASS** (`200`) |
| Resend (מסלול) | **PASS** (API אחרי `sendContactFormEmail`) |
| `after()` / CRM | **PASS** (שורה ב-`agency_leads`, ללא `42501`) |
| `data_lane` | **prod** |
| `status` | **new** |
| מקור | `source_label=contact-page`, `form_id=contact-page` |
| Idempotency | `7ed9d76c888afd3e497e28626d09f0085f176431` · `dup_count=1` |
| **`lead_id`** | **`04ee4648-cd8c-470d-a6ba-a7f1b10948d3`** |
| אימייל בדיקה | `qa-phase-b1-crm-grant-20261210160039@adwrks.test` |
| זמן CRM (UTC) | `2026-12-10T14:00:41Z` |

**אין למחוק ליד** `04ee4648-cd8c-470d-a6ba-a7f1b10948d3` ללא אישור בעלים.

### כשלי CRM 42501 (היסטוריה)

| מדד | ערך |
|-----|-----|
| סה״כ אירועים לפני GRANT | **3** |
| טווח UTC | `2026-12-10T12:22:12Z` — `2026-12-10T13:29:14Z` |
| `formId` | `homepage-contact` ×1, `contact-page` ×2 |
| אחרי GRANT עד אימות מוצלח | **0** כשלים חדשים בלוגים שנסקרו |

### Owner UAT Production

התחברות, דשבורד נקי, זכור אותי, logout, שחזור סיסמה — **OWNER UAT PASS** (מדווח בעלים).

### GA4 / Google Ads (סבב קודם §17.2)

**PASS** — ללא המרות בבדיקה.

### בדיקות אוטומטיות (מקומיות, אחרי תיקון E2E)

| בדיקה | סטטוס |
|--------|--------|
| `contact-api-leads.e2e.mjs` (Contact + Visibility email) | **PASS** |
| `contact-leads-persist.integration.mjs` | **PASS** |
| `agency-admin-service-role-grant-pg.integration.mjs` | **PASS** |

### החלטת סגירה Phase B1

| | |
|--|--|
| **GO לסגירה רשמית של Phase B1** | **כן** — CRM חי, UAT בעלים, מדידה אומתה, hotfix תועד ב-PR #79 |
| **Phase B2 / Wave 3** | **לא התחיל** — ממתין לאישור מפורש |

---

## 19. סגירה רשמית Phase B1 — מאושר (10.12.2025)

בעל האתר אישר **בפועל** (כולל אימות חזותי אחרון במערכת הניהול החיה):

- התחברות, זכור אותי, logout, שחזור סיסמה.
- ניהול פניות, סטטוסים, הערות, חיפוש וסינון.
- קליטת פניית QA והצגתה ב-CRM (`lead_id` §18).

**סטטוס:** **Phase B1 סגור רשמית** מבחינת פונקציונליות.

### ניקוי ליד QA (ידני — בעלים)

| קובץ | מטרה |
|------|------|
| `web/supabase/agency-admin-qa-prod-lead-cleanup-verify-before.sql` | Verify לפני |
| `web/supabase/agency-admin-qa-prod-lead-cleanup.sql` | מחיקת שורה יחידה |
| `web/supabase/agency-admin-qa-prod-lead-cleanup-verify-after.sql` | Verify אחרי |

**אין למחוק לידים אחרים.**