# Phase B2.2 — Reliability, Results UI & Persistent Budget

**Branch:** `feat/phase-b2-professional-audit-foundation`  
**PR:** https://github.com/Adwrks365/adwrks/pull/80  
**Baseline:** `df80deb`  
**Production:** לא merge · לא פרודקשן

---

## Build & Preview

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | PASS |
| `npm run build:docker` (Node 22.13.1) | **PRODUCTION_BUILD_DOCKER_OK** |
| Vercel Preview (HEAD אחרי push) | ראה PR #80 |

**הערה:** build מקומי ללא Docker נכשל בעבר בגלל `NODE_ENV` לא סטנדרטי — השתמשו ב-`npm run build:docker`.

---

## UAT מקומי (ללא סיסמת Preview)

`npx tsx scripts/qa-professional-audit-live-free.mjs https://adwrks.co.il`

| מודול | תוצאה |
|--------|--------|
| technical_seo | 20 עמודים |
| tracking_tags | 11 מערכות |
| lead_readiness | ציון 100 |
| pagespeed | דרך Admin + מפתח PSI + מכסה (משותף לכלי הציבורי) |

**UAT בעלים ב-Preview:** התחברות Admin → `/admin/professional-audit/` → אשר אומדן → הרצה → `/admin/professional-audit/[checkId]/` + `/admin/history/`.

---

## תצוגת תוצאות

- `ProfessionalAuditResultPanels.tsx` — כרטיס סיכום + טאבים לפי מודול (ללא JSON גולמי כ-UI ראשי).
- **המשך הרצה** ממסך תוצאות כש-`pending`/`running`.

---

## מנגנון הרצה — מצב

| נדרש | מצב |
|------|-----|
| שלבים עם checkId + advance | ✅ |
| רענון לא יוצר בדיקה (GET בלבד לתוצאות) | ✅ |
| כשל מודול לא מוחק אחרים | ✅ |
| נעילת advance (token + TTL) + 409 | ✅ חלקי |
| advance מקבילות ללא RPC SQL ייעודי | **סיכון race** — שני טאבים עלולים לרוץ במקביל; 409 + idempotent module skip מקטין |
| Recovery lock שפג תוקף | ✅ `repairRunState` |
| **Background jobs** | **לא** — ההתקדמות תלויה בדפדפן / קריאות advance |

**המשך עתידי (ללא תור חיצוני):** RPC `SELECT FOR UPDATE` על `agency_check_runs` (לא הוחל בלייב).

---

## תקציב מקצועי

| רכיב | מצב |
|------|-----|
| lane `professional` ב-`visibility_reserve_full_check` | ✅ בקוד (`professional-budget.ts`) |
| מכסות מוצעות $5 / $50 / $0.50 | env + fallback memory |
| `PROFESSIONAL_AUDIT_BUDGET_STORE=supabase` | דורש service role + visibility SQL קיים |
| monthly cap SQL | **מוצע** — `web/supabase/professional-audit-budget-monthly.sql` (לא הוחל לייב) |
| fallback ל-memory כש-RPC נכשל | ✅ (לא Production Ready לחיוב) |
| תקציב ציבורי $1 | **לא נגע** |

**PSI:** מכסת cookie יומית משותפת לכלי הציבורי ולמקצועי — שימוש מקצועי מוריד מכסה זמינה לציבור באותו פריסה.

---

## SQL (לא הוחל ב-Supabase חי)

- `professional-audit-budget-monthly.sql`
- `professional-audit-budget-monthly-verify.sql`
- `professional-audit-budget-monthly-rollback.sql`

---

## בידוד

- `data_lane` — agency_check_runs + RLS
- `lane=professional` — תקציט visibility ledger בלבד

---

## בעלים

1. אשר החלת monthly SQL (אופציונלי).
2. Preview UAT + צילומי מסך.
3. הגדר `PROFESSIONAL_AUDIT_BUDGET_STORE=supabase` ב-Preview לאחר אימות RPC.

**Commit SHA:** יתעדכן לאחר push.