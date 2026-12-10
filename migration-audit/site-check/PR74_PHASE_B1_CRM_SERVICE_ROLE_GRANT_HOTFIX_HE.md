# Phase B1 — CRM `service_role` Grant Hotfix

**Repository:** Adwrks365/adwrks  
**Supabase:** `zdtdypwndphsytdsckto` · **Production:** https://adwrks.co.il  
**Branch:** `fix/phase-b1-crm-service-role-grant`

---

## 1. סיכום

| פריט | ערך |
|------|-----|
| תקלה | `42501` · `permission denied for table agency_leads` |
| נתיב קוד | `persistAgencyLeadIfEnabled` → `createAdminServiceClient()` → `upsert` על `agency_leads` |
| תיקון | `GRANT SELECT, INSERT, UPDATE` ל-`service_role` בלבד |
| RLS / anon / authenticated | **ללא שינוי** |

---

## 2. קבצי SQL (נתיבים ב-repo)

| קובץ | מטרה |
|------|------|
| [`web/supabase/agency-admin-phase-b1-service-role-leads-grant.sql`](../../web/supabase/agency-admin-phase-b1-service-role-leads-grant.sql) | התיקון |
| [`web/supabase/agency-admin-phase-b1-service-role-leads-grant-verify.sql`](../../web/supabase/agency-admin-phase-b1-service-role-leads-grant-verify.sql) | Verify read-only |
| [`web/supabase/agency-admin-phase-b1-service-role-leads-grant-rollback.sql`](../../web/supabase/agency-admin-phase-b1-service-role-leads-grant-rollback.sql) | Rollback |
| [`web/supabase/agency-admin-phase-b1-service-role-privileges-audit.sql`](../../web/supabase/agency-admin-phase-b1-service-role-privileges-audit.sql) | Audit מלא Phase B1 (read-only) |

### קישורים GitHub (אחרי merge ל-`main`)

החלף `main` ב-SHA אם נדרש:

- Grant: `https://github.com/Adwrks365/adwrks/blob/main/web/supabase/agency-admin-phase-b1-service-role-leads-grant.sql`
- Verify: `https://github.com/Adwrks365/adwrks/blob/main/web/supabase/agency-admin-phase-b1-service-role-leads-grant-verify.sql`
- Rollback: `https://github.com/Adwrks365/adwrks/blob/main/web/supabase/agency-admin-phase-b1-service-role-leads-grant-rollback.sql`
- Audit: `https://github.com/Adwrks365/adwrks/blob/main/web/supabase/agency-admin-phase-b1-service-role-privileges-audit.sql`

---

## 3. התקנה ידנית (בעלים)

1. Supabase Dashboard → SQL Editor → פרויקט **adwrks.co.il** (`zdtdypwndphsytdsckto`).
2. לפני התיקון (אופציונלי): הרץ `agency-admin-phase-b1-service-role-privileges-audit.sql` → שמור JSON.
3. הרץ **`agency-admin-phase-b1-service-role-leads-grant.sql`** (שורה אחת).
4. הרץ **`agency-admin-phase-b1-service-role-leads-grant-verify.sql`** — ודא:
   - `service_role`: select/insert/update **true**, delete/truncate **false**
   - `anon`: select/insert/update/delete **false**
   - `authenticated`: ללא שינוי מהמצב הקודם (select/insert/update true, delete false)
5. **אין צורך ב-redeploy Vercel** לשינוי GRANT בלבד.
6. הודע לסוכן: «SQL הותקן» → אימות חוזר Contact E2E (פניית QA **אחת**).

### Rollback

הרץ `agency-admin-phase-b1-service-role-leads-grant-rollback.sql` רק אם בעלים מבקש — CRM יפסיק לשמור לידים (מייל נשאר).

---

## 4. Audit הרשאות מול קוד

| אובייקט | שימוש בקוד | `service_role` נדרש |
|---------|------------|---------------------|
| `agency_leads` | upsert אחרי טופס / visibility email | **SELECT, INSERT, UPDATE** ← חסר בפרוד |
| `agency_admin_profiles` | קריאה ב-login כ-`authenticated` + RLS; recovery דרך RPC | **לא** GRANT טבלה (RPC מותקן) |
| `agency_check_runs` | קריאה מ-`/api/admin/check-runs` כ-authenticated | **לא** |
| `agency_login_attempts` | RPC `agency_admin_login_*` (security definer) | **EXECUTE בלבד** (קיים) |
| `agency_admin_recovery_eligible_by_email` | שחזור סיסמה | **EXECUTE** (קיים — UAT PASS) |

**מסקנה:** חסם יחיד מוכח לפני hotfix — `agency_leads` ל-`service_role`. אין להוסיף GRANT לטבלאות נוספות בלי צורך.

---

## 5. כשלי CRM `42501` בפרודקשן (read-only, Vercel logs)

| מדד | ערך |
|-----|-----|
| מספר אירועים `persist_supabase_error` + `42501` (חלון 72h סביב בדיקות B1) | **3** |
| טווח UTC | `2026-12-10T12:22:12Z` — `2026-12-10T13:29:14Z` |
| `formId` (ללא PII) | `homepage-contact` ×1, `contact-page` ×2 |

אין שחזור אוטומטי של פניות. ייתכן שמיילים התקבלו ב-Resend ללא רשומת CRM.

---

## 6. בדיקות (מקומיות)

```bash
cd web
set AGENCY_ADMIN_PG_AUTO_DOCKER=1
npm run test:agency-admin-pg
node scripts/agency-admin-service-role-grant-pg.integration.mjs
npx tsx scripts/contact-leads-persist.integration.mjs
npx tsx scripts/contact-api-leads.e2e.mjs
```

---

## 7. אימות חוזר Production (אחרי SQL — לא לפני אישור)

1. הרץ verify SQL בפרוד.
2. `QA_CONTACT_STAMP=<yyyyMMddHHmmss> node scripts/qa-pr74-prod-contact-live.mjs`
   - טלפון קבוע: **`0500000199`**
   - שם: `[QA] בדיקת מערכת ניהול ADWRKS`
3. מסור `lead_id` לבעלים — **אין מחיקה** ללא אישור.

---

## 8. סטטוס

- **SQL חי:** לא הורץ על ידי סוכן (ממתין לבעלים).
- **פניית QA נוספת:** לא נשלחה (ממתין ל-SQL + אישור).