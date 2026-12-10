# PR #74 — Phase B1 Production Closeout (מסירה סופית)

**ענף:** `feat/phase-b1-admin-foundation`  
**PR:** https://github.com/Adwrks365/adwrks/pull/74  
**Baseline מסירה קודמת:** `8d090fa`  
**Production (אתר):** https://adwrks.co.il  
**Supabase:** `zdtdypwndphsytdsckto` · **Vercel:** `adwrks/adwrks` · `prj_Dire1pDrvlntJZUJ2mSko54FxnYY`

---

## 1. Commit SHA סופי

**`e23defc5e70deb7d6f32e142b6a4bd4647bd8cd1`** (תיעוד closeout + verify-after-cleanup; קוד UX ב־`fd111ac`)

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
| 20 לידי QA ב־`preview` (`qa-pr74-preview-%`) | **PASS** (`qa_preview_count: 20`) |
| QA מחוץ ל־preview lane | **PASS** (`0`) |
| שינוי RLS / פרופילים / RPC | **לא בוצע** בסבב זה |

---

## 6. ניקוי לידי QA (הכנה בלבד)

| בדיקה read-only | סטטוס |
|-----------------|--------|
| 20 מזהים קיימים ב־preview | **PASS** (סטטוסים עודכנו ב-UAT — צפוי) |
| אין QA ב־prod lane | **PASS** |
| מחיקה בפועל | **לא בוצעה** — ממתין לבעלים |

קישורי GitHub (HEAD סופי):

1. **Verify לפני ניקוי:** `web/supabase/agency-admin-qa-preview-leads-verify-before-cleanup.sql`  
2. **Cleanup:** `web/supabase/agency-admin-qa-preview-leads-cleanup.sql`  
3. **Verify אחרי ניקוי:** `web/supabase/agency-admin-qa-preview-leads-verify-after-cleanup.sql`

---

## 7. יצירת Admin קבוע לפרודקשן (הוראות — ללא ביצוע)

**אל תשנו** את חשבון ה-Preview הקיים (`env_lane=preview`). Auth דורש **אימייל ייחודי** לכל משתמש.

| אפשרות | תיאור | המלצה |
|--------|--------|--------|
| **א** | כתובת אימייל ארגונית שנייה (למשל `admin@…` נפרד מ-UAT Preview) | **מומלץ** — ברור, נפרד לחלוטין |
| **ב** | כתובת alias על אותו דומיין (`owner+prod@…`) אם תיבת הדואר תומכת | טוב אם אין תיבה שנייה |
| **ג** | משתמש אישי נפרד לפרודקשן בלבד | פחות מומלץ לטווח ארוך |

**צעדים (בעלים, ב-Supabase Dashboard):**

1. **Authentication → Users → Add user** — אימייל חדש (לא אימייל ה-Preview UAT), סיסמה חזקה (לא לשתף בצ'אט).  
2. העתקת **UUID** של המשתמש מ-Auth.  
3. **SQL Editor** (לאחר אישור):  
   `insert into public.agency_admin_profiles (user_id, role, display_name, is_active, env_lane) values ('<AUTH_UUID>', 'admin', 'מנהל Adwrks', true, 'prod');`  
4. אימות read-only: שורה אחת עם `env_lane=prod`, `is_active=true`, `role=admin`, `user_id` תואם Auth.  
5. **לא** ליצור `manager`. **לא** לעדכן `env_lane` של משתמש Preview ל־`prod`.

---

## 8. משתני Production ב-Vercel (audit — ללא שינוי, ללא ערכים)

נאסף מ־`npx vercel env ls` ב־`web/` (שמות בלבד).

| Variable | סטטוס נוכחי (Production) | נדרש לפרודקשן Admin/CRM | פעולה |
|----------|---------------------------|--------------------------|--------|
| `SUPABASE_URL` | קיים (Secret) | כן | **אין שינוי עכשיו** — כבר מוגדר |
| `SUPABASE_SECRET_KEY` | קיים (Secret) | כן (שרת בלבד) | **אין שינוי עכשיו** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **חסר ב-Production** (קיים ב-Preview branch בלבד) | כן (Auth client `/admin`) | **להוסיף לפני GO** — ערך publishable מ-Supabase |
| `AGENCY_DATA_LANE` | **חסר** | `prod` | **להוסיף לפני GO** |
| `AGENCY_LEADS_STORE` | **חסר** | `supabase` | **להוסיף לפני GO** |
| `AGENCY_ADMIN_PASSWORD_RECOVERY` | **חסר** | `1` | **להוסיף לפני GO** (אם רוצים UI שחזור) |
| `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD` | **חסר** | `1` רק **אחרי** אישור מפורש | **לא להפעיל** עד UAT prod recovery |
| `AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS` | **חסר** | בדרך כלל **לא נדרש** ל־`https://adwrks.co.il` (trusted prod origin בקוד) | אופציונלי ל-preview נוספים |
| `ADWRKS_E2E_MOCK_*` / `AGENCY_LEADS_E2E_*` / `CONTACT_FORM_E2E_MOCK` / `REPORT_EMAIL_E2E_MOCK` | **לא מופיעים** ב-Production | חייבים להישאר **כבויים** | **PASS** (לא מוגדרים) |

משתני אתר ציבורי (visibility, public scan, Resend לטפסים) — **קיימים**; **לא שונו** במסגרת PR #74.

---

## 9. שחזור סיסמה בפרודקשן — מוכנות

| רכיב | סטטוס |
|------|--------|
| Supabase Site URL + Redirects + SMTP Resend + תבנית עברית | **OWNER** הוגדר ידנית (לא נגע בסוכן) |
| Recovery RPC | **PASS** (read-only) |
| Preview UAT | **OWNER UAT PASS** |
| קוד: `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1` | **חסום בקוד** עד flip ב-Vercel |
| הפעלה עתידית | 1) Admin prod + env vars · 2) Flip `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1` · 3) UAT איפוס אחד על `https://adwrks.co.il/admin/` |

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
| Production build Docker Node 22 | **NOT RUN** בסבב זה (שינויי אחרונים — UX/admin בלבד; build אחרון **PASS** על `fd111ac`) |
| 12/12 רגרסיה מלאה ציבורית | **לא חוזר** — לא נדרש לפי בעלים; smoke PR68 **PASS** |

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

## 14. חסמים שנותרו לפני GO

1. הגדרת משתני **Production** החסרים (טבלה §8).  
2. יצירת **Admin prod** (לא להמיר Preview).  
3. ניקוי **20 לידי QA** (אופציונלי לפני prod CRM נקי).  
4. Merge + deploy — **ממתין לאישור בעלים**.  
5. UAT prod: שחזור סיסמה, פנייה חיה — **אחרי** flip env.  
6. Session לאחר סגירת דפדפן — **לא חוסם** אם בעלים מקבל סיכון.

---

## 15. החלטה GO / NO-GO

| | |
|--|--|
| **מצב קוד + Preview** | **מוכן למיזוג טכני** (PR mergeable, checks pass, Owner UAT רחב PASS) |
| **GO לפרודקשן מלא** | **NO-GO עד** משתני Vercel prod + Admin prod + (מומלץ) ניקוי QA |
| **המלצה** | **GO מותנה ל-merge** לאחר אישור בעלים → ואז סבב הגדרות prod לפני CRM חי |

**Phase B2 / Wave 3:** לא התחיל.