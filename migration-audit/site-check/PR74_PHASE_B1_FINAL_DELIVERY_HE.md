# PR #74 — סגירת Phase B1 & Production Readiness (מסירה סופית)

**ענף:** `feat/phase-b1-admin-foundation`  
**Baseline בתחילת סבב:** `5342251ec9cb65abef3d3470e77ab51da5cba3c4`  
**PR:** https://github.com/Adwrks365/adwrks/pull/74  
**Vercel:** `adwrks` · `prj_Dire1pDrvlntJZUJ2mSko54FxnYY`  
**Supabase:** `zdtdypwndphsytdsckto`

---

## 1. Commit SHA סופי

עדכן ל-**HEAD** של `feat/phase-b1-admin-foundation` בעת המסירה (לאחר `ea0a985` — Recovery RPC; סבב Login/Dashboard UX נפרד).

**Owner UAT — שחזור סיסמה Preview:** **PASS** (מייל Resend, עברית, איפוס, התחברות, דשבורד, logout) — 2025-12-10. פירוט: `PR74_LOGIN_DASHBOARD_UX_POLISH_HE.md`.

סבבים קודמים: שחזור סיסמה מוקשח (eligibility RPC), Remember session/CSRF, CRM.

---

## 2. Vercel Preview Ready

| בדיקה | סטטוס |
|--------|--------|
| Push ל-`feat/phase-b1-admin-foundation` | לאחר קומיט סבב זה |
| Preview על `5342251` | **SUCCESS** (לפני קומיט סבב זה) |
| URL טיפוסי | `https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app` |

---

## 3. סטטוס דרישות Phase B1 (תמצית)

| אזור | סטטוס |
|------|--------|
| CRM ליבה (לידים, modal, דשבורד, חיפוש) | **PASS** (קוד + UAT קודם; ראה ידני) |
| Auth / CSRF / cookies | **PASS** (יחידות); Remember **session** | UAT ידני מומלץ |
| שחזור סיסמה Preview | **OWNER UAT PASS** (Resend + איפוס מלא) |
| זכירת אימייל ב-Login (localStorage) | **PASS** (קוד + יחידות); דפדפן | **NOT RUN** |
| קליטת לידים מטפסים | **PASS** (מסלול `/api/contact/`); מיפוי בנספח |
| היסטוריית בדיקות | **PASS** (מודול קיים, ללא סריקות חדשות) |
| Production release | **מוכן בתיעוד** — **לא בוצע** |

---

## 4. שחזור סיסמה

- Preview: `AGENCY_ADMIN_PASSWORD_RECOVERY=1` + `AGENCY_DATA_LANE=preview`.
- Production מוכן בקוד: `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1` (כבוי עד אישור).
- בדיקת פרופיל פעיל + lane לפני שליחת מייל; callback ללא open redirect.
- מדריך: `PR74_PASSWORD_RECOVERY_RUNBOOK_HE.md`
- Supabase Site URL / SMTP / תבנית: **לא נבדקו בסוכן** (MCP Supabase לא זמין) — **BLOCKED** / הוראות ידניות במדריך.

---

## 5. הגדרות ידניות לבעל האתר

1. אימות Remember me על Preview (אותה כתובת host).
2. אישור תבנית מייל איפוס סיסמה + Redirect URLs ב-Supabase.
3. יצירת מנהל **Production** נפרד (לא QA).
4. הפעלת `AGENCY_LEADS_STORE=supabase` ב-Production רק לאחר אישור.
5. הפעלת `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1` רק לאחר סעיף 2.
6. UAT CRM על 20 לידי QA (ללא seed מחדש).
7. החלטת GO לפרסום.

---

## 6. מיפוי טופסי אתר → CRM

ראה **`PR74_PUBLIC_FORMS_CRM_MAP_HE.md`** (טבלה מלאה).

---

## 7. שמירת לידים (`persistAgencyLeadIfEnabled`)

| בדיקה | סטטוס |
|--------|--------|
| מייל לפני CRM; כשל DB לא חוסם מייל | **PASS** (קוד + `after`) |
| Timeout 12s | **PASS** (קוד) |
| Idempotency / ignoreDuplicates | **PASS** (קוד) |
| ללא PII בלוג שגיאה | **PASS** (קוד — רק prefix/hash) |
| תשובת API לא מבטיחה CRM | **PASS** |
| אינטגרציה מול Supabase חי | **NOT RUN** (ללא credentials בסוכן) |

---

## 8. Auth ואבטחה

| בדיקה | סטטוס |
|--------|--------|
| Unit CSRF (ללא `*.vercel.app` גלובלי) | **PASS** (13 tests) |
| Cookie policy + recovery safe-next | **PASS** (unit) |
| Rate limit login/recover | **PASS** (קוד) |
| PATCH לידים מ-Preview עם סשן | **NOT RUN** |
| Remember me | **NOT RUN** (בעלים) |
| Logout / cache | **NOT RUN** (ידני) |

---

## 9. Admin / Manager

| בדיקה | סטטוס |
|--------|--------|
| RBAC ב-API (`admin` vs `manager`) | **PASS** (קוד + `qa-pr74-admin-e2e` מקומי — **NOT RUN** בסוכן ללא `.env.agency-qa.local`) |
| משתמש מושבת / lane | **PASS** (קוד `getAgencySession`) |
| CRM כתיבה על QA leads | **NOT RUN** |

---

## 10. בידוד Preview / Production

| בדיקה | סטטוס |
|--------|--------|
| `AGENCY_DATA_LANE` + `data_lane` בטבלאות | **PASS** (קוד) |
| `adminProfileMatchesDeploymentLane` | **PASS** (קוד) |
| אין העברת נתוני preview ל-prod | **PASS** (מדיניות + תיעוד) |

---

## 11. רגרסיה אתר ציבורי (מול Preview PR #74)

| סקריפט | סטטוס | הערה |
|--------|--------|------|
| `qa-google-tags-queue.mts` | **PASS** | |
| `qa-pr73-preview-smoke.mjs` (Preview URL) | **PARTIAL FAIL** | 404 צפוי קיבל 200; חיפוש מחרוזות ב-sitemap-he נכשל (פורמט URL) |
| `qa-pr73-public-tools.mjs` (Preview URL) | **FAIL** | סקריפט מצפה לסמני HTML סטטיים — RSC Preview לא מתאים; להריץ מול `npm run build && start` מקומי |
| `qa-pr68-site-check-smoke.mjs` | **NOT RUN** | דורש שרת מקומי + Playwright |
| `qa-google-tags-e2e.mjs` | **NOT RUN** | Playwright |
| `qa-pr73-hub-filter.mjs` | **NOT RUN** | Playwright |
| `qa-pr76-*` | **NOT RUN** | Playwright |
| `qa-wave2-security.mjs` | **NOT RUN** | שרת מקומי |
| `public-wave2-scan-pg.integration.mjs` | **NOT RUN** | DB מבודד |
| `visibility-budget-pg.integration.mjs` | **NOT RUN** | DB מבודד |
| Contact / Resend | **PASS** (unit `lead-email-visibility-demo.test.ts` בלבד) |
| `npm run typecheck` | **PASS** |
| Production build Node 22 Docker | ראה סעיף 12 |

**הערה:** בדיקת האתר החי (`main`) אינה תחליף לרגרסיה על קומיט PR #74 — יש להריץ סקריפטים מול Preview או שרת build מקומי מהענף.

---

## 12. Production Build

| בדיקה | סטטוס |
|--------|--------|
| `node scripts/production-build-node20-docker.mjs` (Node 22) | **NOT RUN** בסבב זה (עבר על `5342251`); להריץ אחרי קומיט סופי |

---

## 13. בדיקות ידניות שנותרו

- Remember me (בעלים).
- שחזור סיסמה E2E עם מייל אמיתי (באישור).
- CRM: modal, KPI, פילטרים, מובייל, 20 לידי QA.
- CSRF + שמירת הערות על Preview.
- רגרסיה Playwright מול build מקומי מהענף.
- בדיקות POST פרסום אחרי GO.

---

## 14. חסמים אמיתיים

1. אין merge / deploy prod ללא אישור.
2. Supabase Auth גלובלי / SMTP / תבנית — דורש בעלים.
3. MCP Supabase לא זמין לקריאת הגדרות Auth.
4. אין credentials ל-E2E admin / DB בסוכן.
5. Remember me לא אומת.

---

## 15. ניקוי QA (הכנה בלבד)

- `agency-admin-qa-preview-leads-cleanup.sql` — 20 `lead_id` + `data_lane=preview` — **PASS** (אימות קובץ).
- `agency-admin-qa-preview-leads-verify-before-cleanup.sql` — **נוסף** בסבב זה.
- **לא בוצע ניקוי.**

---

## 16. תוכנית פרסום

`PR74_PRODUCTION_RELEASE_PLAN_HE.md`

---

## 17. פרטיות והמלצות שמירה (ללא הפעלה)

- לידים: שמירה לפי צורך עסקי; מחיקת לידים לא רלוונטיים — ידני עד מדיניות מאושרת.
- היסטוריית בדיקות: lane נפרד; לא לייבא cache סריקות ציבורי אוטומטית.
- לוגים: ללא PII בלוגי agency-leads (מיושם).
- השבתת משתמש: `is_active=false` מיידי.
- גיבוי: Supabase backups לפי תוכנית Supabase/Vercel הקיימת.
- **אין** מחיקה אוטומטית או שינוי מדיניות ללא אישור.

---

## 18. המלצת GO / NO-GO

## **NO-GO** לפרסום Production כעת

נותרו: אישור בעלים (Remember me, recovery prod, CRM prod, מנהל prod, UAT CRM, רגרסיה מלאה על build מקומי מהענף).

Phase B1 **מוכן להמשך UAT על Preview** עם תיעוד והכנת פרסום.

---

## 19. מסמכים ב-Git (סבב זה)

| קובץ |
|------|
| `PR74_PHASE_B1_FINAL_DELIVERY_HE.md` |
| `PR74_PUBLIC_FORMS_CRM_MAP_HE.md` |
| `PR74_PASSWORD_RECOVERY_RUNBOOK_HE.md` |
| `PR74_PRODUCTION_RELEASE_PLAN_HE.md` |
| `PR74_PERMISSIONS_AND_BOOTSTRAP_HE.md` |
| `PR74_REMEMBER_ME_AUTH_HARDENING_HE.md` (סבב קודם) |
| `agency-admin-qa-preview-leads-verify-before-cleanup.sql` |

**לא בוצע merge. לא הופעלה מערכת ניהול בפרודקשן.**