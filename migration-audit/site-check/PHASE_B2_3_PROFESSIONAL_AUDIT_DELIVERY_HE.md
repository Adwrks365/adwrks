# Phase B2.3 — Atomic Execution, Budget Safety & Free Modules UAT

**Branch:** `feat/phase-b2-professional-audit-foundation`  
**PR:** https://github.com/Adwrks365/adwrks/pull/80  
**Baseline:** `bc38961`

---

## 1. Commit & Preview

| פריט | ערך |
|------|-----|
| **Commit SHA** | (לאחר push — עדכן מ-`git rev-parse HEAD`) |
| **Preview (adwrks)** | https://adwrks-git-feat-phase-b2-professional-audit-foundation-adwrks.vercel.app/admin/professional-audit/ |

---

## 2. אימות משתני Preview (בעלים / Vercel)

יש לאמת ב-Vercel → Project **adwrks** → Environment **Preview** → Branch `feat/phase-b2-professional-audit-foundation`:

| משתנה | נדרש |
|--------|------|
| `AGENCY_DATA_LANE` | **`preview`** |
| `SUPABASE_URL` + מפתחות Admin | כמו PR #74 (אין להניח אוטומטי מ-#80) |
| `PAGESPEED_API_KEY` | ל-PSI Live |
| `PROFESSIONAL_AUDIT_ALLOW_PAID` | **לא מוגדר** / `0` |
| `PROFESSIONAL_AUDIT_LEGACY_ADVANCE` | `1` עד החלת SQL B2.3 ב-Supabase |
| `PROFESSIONAL_AUDIT_MOCK` | **לא** (ל-UAT Live) |
| `PROFESSIONAL_AUDIT_BUDGET_STORE` | `supabase` לאחר SQL; עד אז `memory` ל-Mock בלבד |

**אין לשנות Production env.**

---

## 3. Atomic execution

**SQL (לא הוחל בלייב):**

- `web/supabase/professional-audit-budget-monthly.sql`
- `web/supabase/professional-audit-b2.3-install.sql`
- Verify: `professional-audit-b2.3-verify.sql`
- Rollback: `professional-audit-b2.3-rollback.sql` (+ monthly rollback)

**RPC:**

- `professional_audit_claim_module` — FOR UPDATE, lease, executionId
- `professional_audit_complete_module` — token matching, stale rejected
- `professional_audit_heartbeat`
- `professional_audit_lookup_idempotency` / `register_run`
- `professional_audit_cancel_remaining`

**קוד:** `run-advance-atomic.ts` + `advance/route.ts`

| מצב | תיאור |
|-----|--------|
| **PASS** | לאחר SQL + ללא `LEGACY_ADVANCE`, claim אטומי |
| **BLOCKED** | Preview ללא SQL — דורש `PROFESSIONAL_AUDIT_LEGACY_ADVANCE=1` או התקנת SQL |
| **FAIL** | Race ב-legacy בלבד |

**Concurrency PG:** `node scripts/professional-audit-atomic-pg.integration.mjs` עם `VISIBILITY_PG_AUTO_DOCKER=1` ו-`pg` מותקן — **NOT RUN** אם Docker/`pg` חסרים בסביבת CI מקומית.

---

## 4. תקציב

| בדיקה | סטטוס |
|--------|--------|
| הסרת fallback memory בנתיב supabase-paid | **PASS** (קוד) |
| ריצה חינמית $0 — ללא visibility reserve | **PASS** (unit) |
| paid + store supabase בלי DB | **fail-closed** **PASS** (unit) |
| Production Ready ledger | **BLOCKED** — SQL לא הוחל בפרויקט החי |

---

## 5. PageSpeed quota audit

| נושא | ממצא |
|------|------|
| אחסון | **Cookie חתום** (`adwrks_psi_day`), לא DB |
| מכסה | **3 ליום** (`PAGESPEED_DAILY_LIMIT`) |
| Mobile + Desktop במקצועי | **2 צריכות** (`consumePageSpeedCheck` לכל אסטרטגיה) |
| השפעה על ציבור | **אותו cookie/מכסה** בפריסת Vercel — מקצועי מקטין נותר לציבור |
| הפרדת מכסות | **לא מומש** (דורש אישור — DB או counter נפרד) |

---

## 6. UAT ארבעה מודולים

| מודול | ספרייה ישירה | API מקצועי + UI |
|--------|----------------|------------------|
| Technical SEO | **PASS** (`qa-professional-audit-live-free.mjs`) | **NOT RUN** (דורש Admin Preview) |
| Tracking Tags | **PASS** | **NOT RUN** |
| Lead Readiness | **PASS** | **NOT RUN** |
| PageSpeed | **BLOCKED** בסקריפט (מפתח/מכסה) | **NOT RUN** עד Preview Login |

**הוראות UAT קצרות (בעלים):** Admin → בדיקה מקצועית → `https://adwrks.co.il` → 4 מודולים חינמיים → אשר אומדן → המתן לסיום → תוצאות (טאבים) → היסטוריה → פתיחה מחדש (ללא advance אוטומטי).

---

## 7. בדיקות

| בדיקה | PASS / FAIL / BLOCKED / NOT RUN |
|--------|----------------------------------|
| Unit registry + advance repair | **PASS** (11 tests) |
| Budget fail-closed | **PASS** |
| Typecheck | **PASS** |
| `build:docker` Node 22 | **PASS** |
| PG concurrent claim | **NOT RUN** (חסר Docker/pg בסשן) |
| רגרסיה מלאה ציבור/CRM | **NOT RUN** (מחוץ לסקופ אוטומטי בסשן) |

---

## 8. פעולות בעלים

1. אמת משתני Preview בטבלה §2.  
2. החל SQL (monthly + b2.3) ב-Supabase **באישור** — זכור: preview+prod חולקים פרויקט.  
3. הרץ `professional-audit-b2.3-verify.sql`.  
4. הסר `PROFESSIONAL_AUDIT_LEGACY_ADVANCE` לאחר אימות atomic.  
5. UAT + צילומי מסך.  
6. **אין merge / אין ספקים בתשלום.**

---

## 9. חסמים לפני ספקים בתשלום

- SQL atomic + monthly בפרויקט החי מאומת  
- תקציב Supabase fail-closed ב-Preview  
- UAT מלא דרך UI  
- הפרדת PSI אופציונלית — אישור בעלים  
- `PROFESSIONAL_AUDIT_ALLOW_PAID` + DataForSEO/OpenAI — **לא**