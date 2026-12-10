# PR #74 — אימות טכני סופי

## Commit SHA
*(מתעדכן ב-push)*

## Preview Ready
Vercel Preview על הענף — לבדוק `gh pr checks 74` על HEAD.

---

## Contact API E2E (`scripts/contact-api-leads.e2e.mjs`)

| תרחיש | סטטוס |
|--------|--------|
| Resend mock → שליחה מוצלחת → שמירת ליד (preview lane) | **PASS** |
| כשל שליחת מייל → ללא CRM | **PASS** |
| Store disabled (`AGENCY_LEADS_STORE` off) | **PASS** |
| שתי פניות שונה `formId` — מפתחות idempotency שונים | **PASS** |
| כשל DB / timeout ב-persist (fail-open, ללא PII בלוג) | **PASS** |
| Retry אוטומטי ב-persist | **N/A** — אין retry במימוש (ניסיון יחיד) |
| `after()` בייצור | **PASS** בפרוד; ב-E2E `AGENCY_LEADS_E2E_CAPTURE=1` מריץ `await persist` (אותה לוגיקה) |

**הערה:** דגלי E2E (`CONTACT_FORM_E2E_MOCK`, `AGENCY_LEADS_E2E_CAPTURE`, `REPORT_EMAIL_E2E_MOCK`, `ADWRKS_E2E_MOCK_ADMIN_RPC`) — **לא להגדיר ב-Production**.

---

## Visibility Report Email E2E

| תרחיש | סטטוס |
|--------|--------|
| שליחת דוח (mock dir) + ליד אימייל בלבד | **PASS** |
| `form_id` / `source_label` = `visibility-report-email` | **PASS** |
| `phone` ריק (ללא מספר מומצא) | **PASS** |
| כשל שליחה → ללא ליד | **PASS** |
| ללא תוכן סריקה מלא בליד | **PASS** |
| כפילות `checkId` (זיכרון מופע) → `alreadySent` | **PASS** |
| דיוור שיווקי אוטומטי | **N/A** — לא קיים במימוש |

---

## Rate limiting

| בדיקה | סטטוס |
|--------|--------|
| Postgres מבודד: 8 ניסיונות → נעילה → `clear` (5436) | **PASS** (`login-rate-limit-pg.integration.mjs`) |
| RPC חסר / לא זמין → fail-closed (`unavailable`) | **PASS** (ב-E2E) |
| שחזור סיסמה + הודעה כללית (ללא ספק קיום משתמש) | **PASS** (ב-E2E) |
| HTTP 429 על `/api/admin/login` מול Preview חי | **NOT RUN** — ללא עומס על Supabase prod |

---

## Manager QA — בעלים
ראה `PR74_MANAGER_QA_OWNER_CHECKLIST_HE.md` (יצירת משתמש **רק באישור**).

---

## Supabase Auth (read-only, ללא שינוי)

| שדה | מצב נוכחי |
|-----|-----------|
| Site URL | `http://localhost:3000` |
| Redirect URLs | ריק |
| SMTP מותאם | לא מוגדר |
| `external_email_enabled` | `true` |

### מומלץ לפני שחזור פרוד

| הגדרה | ערך |
|--------|-----|
| **Site URL** | `https://adwrks.co.il` |
| **Preview Redirect URLs** | `https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app/admin/auth/callback` |
| | `https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app/admin/reset-password/` |
| **Production Redirect URLs** | `https://adwrks.co.il/admin/auth/callback` |
| | `https://adwrks.co.il/admin/reset-password/` |

**השפעה על ADWRKS:** שינוי Site URL ב-Supabase משפיע על **קישורי Auth** בלבד; האתר הציבורי נשען על `SITE.domain` בקוד (`https://adwrks.co.il`). אין שינוי IA/מטא-דאטה ציבורי.

**תבנית מייל:** `PR74_PASSWORD_RECOVERY_RUNBOOK_HE.md` (נוסח מומלץ).

**SMTP:** ברירת מחדל Supabase (`external_email_enabled`) מאפשרת בדיקת QA עם משתמש קיים **במגבלות שליחה** של Dashboard; SMTP מותאם מומלץ לפרוד (מיתוג/מכסות) — **רק באישור בעלים**.

---

## פעולות בעלים שנותרו

1. Remember me (ידני בדפדפן).
2. Manager QA לפי צ'קליסט + השבתת משתמש.
3. Supabase URL Configuration + תבנית איפוס סיסמה.
4. UAT CRM על 20 לידי QA (ללא מחיקה).
5. `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD` + מנהל prod — אחרי GO.

---

## GO / NO-GO

**NO-GO** לפרסום Production. **עצירה לפני merge** — אימות טכני מקומי הושלם; UAT בעלים נשאר.