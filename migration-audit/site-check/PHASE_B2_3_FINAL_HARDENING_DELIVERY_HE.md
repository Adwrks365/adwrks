# Phase B2.3 — Final Hardening & SQL Installation Readiness (PR #80)

**Branch:** `feat/phase-b2-professional-audit-foundation`  
**PR:** https://github.com/Adwrks365/adwrks/pull/80  
**Baseline:** `d79274a`  
**Supabase (shared Preview + Production):** `zdtdypwndphsytdsckto`  
**Vercel:** `adwrks/adwrks` · `prj_Dire1pDrvlntJZUJ2mSko54FxnYY`  

> **עצירה:** לא בוצע merge, לא הופעל Production env, לא הורץ SQL על המסד החי.

---

## 1. Commit SHA

יימסר לאחר `git push` של חבילת hardening זו (ראה סוף מסמך — עדכון ידני של SHA ב-PR).

---

## 2. Preview Ready

| בדיקה | סטטוס |
|--------|--------|
| Vercel project ID | **PASS** — `prj_Dire1pDrvlntJZUJ2mSko54FxnYY` |
| `vercel link` + `env ls` | **PASS** |
| משתני ענף (branch-specific) | **PASS** — ראה §4 |
| `PROFESSIONAL_AUDIT_LEGACY_ADVANCE` | **PASS** — לא מוגדר (נכון ל-UAT סופי) |
| Preview deployment HTTP (לאחר push) | **NOT RUN PASS** — יש לאמת ידנית URL מ-PR checks |
| בדיקה מקצועית מלאה דרך UI (אטומי) | **BLOCKED עד SQL** — ללא RPC צפוי `503` / `atomic_unavailable` (מכוון) |

---

## 3. קישור Preview

לאחר push: https://github.com/Adwrks365/adwrks/pull/80 → Vercel deployment לענף `feat/phase-b2-professional-audit-foundation`.

---

## 4. אימות משתני Preview (ללא ערכים רגישים)

סקריפט: `web/scripts/audit-pr80-preview-env.mjs`

| משתנה | סטטוס ענף |
|--------|-----------|
| `AGENCY_DATA_LANE` | `branch_ok` (= `preview`) |
| `AGENCY_LEADS_STORE` | `branch_ok` (= `supabase`) |
| `SUPABASE_URL` | `branch_ok` |
| `SUPABASE_SECRET_KEY` | `branch_ok` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `branch_ok` |
| `AGENCY_ADMIN_PASSWORD_RECOVERY` | `branch_ok` (= `1`) |
| `PROFESSIONAL_AUDIT_BUDGET_STORE` | `branch_ok` (= `supabase`) |
| `PAGESPEED_API_KEY` | **MISSING על הענף** — מודול PageSpeed בבדיקה מקצועית דורש מפתח; העתקה לענף בלבד מ-Vercel Production / `.env.local` (לא להחליף מפתח קיים) |
| `PROFESSIONAL_AUDIT_MOCK` | לא מופיע / OK |
| `PROFESSIONAL_AUDIT_ALLOW_PAID` | לא מופיע / OK |
| `PROFESSIONAL_AUDIT_LEGACY_ADVANCE` | חסר — OK ל-UAT סופי |

הגדרה: `web/scripts/setup-pr80-preview-env.mjs` (לא מדפיס סודות).

---

## 5. PostgreSQL integration (מבודד — לא Supabase חי)

**סקריפט:** `npm run test:professional-audit-b23-pg`  
**קונטיינר:** `postgresql://127.0.0.1:5436` (`adwrks-agency-admin-test`) או `VISIBILITY_PG_AUTO_DOCKER=1` + פורט ייעודי.

**תיקון קריטי ב-SQL:** משתנה PL/pgSQL בשם `found` הצליח על `FOUND` ב-`professional_audit_claim_module` — תוקן ל-`elem_done` ב-`professional-audit-b2.3-install.sql`.

| תרחיש | סטטוס |
|--------|--------|
| Atomic module claim | **PASS** |
| Concurrent claims (10 חיבורים) | **PASS** |
| Concurrent budget reserves (professional) | **PASS** |
| Duplicate run / idempotency | **PASS** |
| Lease expiration → reclaim | **PASS** |
| Heartbeat | **PASS** |
| Stale worker / execution token mismatch | **PASS** |
| Complete + resume | **PASS** |
| Cancellation (`cancel_remaining`) | **PASS** |
| Daily cap (professional lane) | **PASS** |
| Monthly cap | **PASS** |
| Per-run tool cap | **PASS** |
| `data_lane` isolation (preview vs prod) | **PASS** |
| Public vs professional budget separation | **PASS** |
| `anon` cannot `EXECUTE` claim RPC | **PASS** |

**לא הורץ / מחוץ לסקריפט הנוכחי:**

| תרחיש | סטטוס |
|--------|--------|
| Provider timeout / DB unavailable (simulate) | **NOT RUN** — כיסוי חלקי ב-unit (`professional-budget`, `paid-provider-guard`) |
| Unknown charge handling | **NOT RUN** (אין ספק בתשלום ב-B2.3) |
| `professional-audit-atomic-pg.integration.mjs` (agency B1 fixture) | **FAIL** — `auth.uid()` חסר ב-PG מינימלי; **הסקריפט הקנוני הוא B2.3** |

---

## 6. Concurrent execution & budget

- **הרצות מקבילות claim:** 10 clients → **winner יחיד** — **PASS**  
- **הרצות מקבילות reserve תקציב professional:** 4 clients — **PASS**

---

## 7. Fail-closed (שרת)

| מסלול | סטטוס |
|--------|--------|
| `PROFESSIONAL_AUDIT_MOCK` / `ALLOW_PAID` כבוי | **PASS** (unit + gate) |
| `PROFESSIONAL_AUDIT_BUDGET_STORE=memory` לתשלום | **PASS** — `paid-provider-guard` + `professional-budget` |
| Reserve נכשל / RPC חסר | **PASS** — fail-closed ב-create/advance |
| מודולים חינמיים ($0) ללא reserve | **PASS** (unit) |
| Fallback ל-memory לקריאה חיה בתשלום | **אין** — **PASS** (ביקורת קוד) |

מגבלות בדיקה מוצעות (לא מאושרות לפרודקשן חי): $5/יום, $50/חודש, $0.50/בדיקה — נאכפות ב-RPC visibility + monthly helper.

---

## 8. אבטחת RPCs (GRANT אפקטיבי, לא רק RLS)

קובץ: `web/supabase/professional-audit-b2.3-install.sql`

| דרישה | סטטוס |
|--------|--------|
| `SECURITY DEFINER` + `search_path = public` | **PASS** |
| שמות `public.*` מפורשים | **PASS** |
| `REVOKE ALL` מ-`PUBLIC`, `anon`, `authenticated` על טבלאות + פונקציות | **PASS** |
| `GRANT EXECUTE` רק ל-`service_role` | **PASS** |
| בדיקת `has_function_privilege('anon', … claim …)` | **PASS** (integration) |
| אין הרחבת הרשאות ל-`agency_check_runs` ל-anon | **PASS** (RPC דרך service role בלבד מהאפליקציה) |
| Admin authorization | **PASS** — נבדק ב-Next API לפני קריאת RPC; משתמש אינו יכול לקרוא RPC ישירות בלי מפתח service |

`data_lane` נקבע מהשרת (`AGENCY_DATA_LANE`), לא מהלקוח.

---

## 9. הפרדת תקציבים ו-lanes

| בידוד | סטטוס |
|--------|--------|
| Public `$1/day` (visibility_free) | **לא שונה** — integration מאשר reserve נפרד |
| Professional lane | **PASS** — `lane=professional`, `tool_id=professional_audit` |
| Preview `data_lane` מול prod | **PASS** (claim) |
| צריכת תקציב ציבורי על ידי בדיקה מקצועית | **לא** — tool_id/lane שונים (**PASS** ב-PG) |

---

## 10. Build ורגרסיה

| בדיקה | סטטוס |
|--------|--------|
| `npm run typecheck` | **PASS** |
| `npm run build:docker` (Node 22.13.1) | **PASS** |
| `npm run test:professional-audit-unit` (11 tests) | **PASS** |
| `qa-professional-audit-live-free.mjs` | **PASS** (הרצה קודמת; ללא PSI אם אין מפתח) |
| רגרסיה מלאה PR #74 / CRM / Wave / Public scan על Preview | **NOT RUN** — דורש deployment + סשן Admin; לא בוצע בסשן זה |

---

## 11. חבילת SQL (התקנה אחת מסודרת — **לא הורץ על החי**)

**Supabase משותף ל-Preview ו-Production** — התקנה משפיעה על שניהם; מותר רק לאחר אישור בעלים.

| שלב | קובץ (נתיב ב-repo) |
|-----|---------------------|
| 1. Preflight (read-only) | `web/supabase/professional-audit-owner-preflight.sql` |
| 2a. תקציב חודשי | `web/supabase/professional-audit-budget-monthly.sql` |
| 2b. אטומי B2.3 | `web/supabase/professional-audit-b2.3-install.sql` |
| 3. Verify | `web/supabase/professional-audit-b2.3-verify.sql` |
| 4. Rollback | `web/supabase/professional-audit-b2.3-rollback.sql` (+ rollback חודשי אם הוחל) |

**הוראות:** `web/supabase/professional-audit-owner-install.sql` (סדר תלויות; אפשר `BEGIN`/`COMMIT` ב-SQL Editor).

**קישורי GitHub (עדכן `COMMIT_SHA` אחרי push):**

- Preflight: `https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-owner-preflight.sql`
- Monthly: `https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-budget-monthly.sql`
- Install: `https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-b2.3-install.sql`
- Verify: `https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-b2.3-verify.sql`
- Rollback: `https://github.com/Adwrks365/adwrks/blob/COMMIT_SHA/web/supabase/professional-audit-b2.3-rollback.sql`

**אין איחוד transaction** של monthly + atomic בקובץ יחיד — שמירה על סיכון rollback נפרד כמו ב-B1.

---

## 12. PageSpeed — מכסות (תכנון בלבד)

| שכבה | התנהגות |
|------|----------|
| **כלי ציבורי** | 3 פעולות/יום למבקר — cookie חתום (`daily-limit.ts`); Mobile+Desktop = 2 צריכות; מחיקת cookies מאפסת מכסה למבקר; דפדפנים נפרדים = מכסות נפרדות |
| **ספק Google PSI** | מכסת פרויקט API (מפתח `PAGESPEED_API_KEY`) — משותפת לכל הקריאות מהפרויקט |
| **בדיקה מקצועית (היום)** | משתמשת באותו `consumePageSpeedCheck()` — **שיתוף מכסת cookie ציבורית**; לא מוצג כ-job רקע |
| **הצעה למכסה מקצועית (לא מופעלת)** | טבלת מכסה יומית per `check_id` / `data_lane` ב-DB, גבול נפרד מהכלי הציבורי, עדיין כפוף ל-provider reserve ולתקרת visibility; אין הגדלת מכסות ללא אישור |

---

## 13. מנגנון הרצה (UI)

- תלוי בדפדפן (לולאת advance) — **לא** background job.  
- מצבים: בתהליך / מודול פעיל / הושלם / כשל חלקי / המשך / ביטול מודולים שלא התחילו — **מיושם ב-UI** (לא אומת ב-UAT מלא ללא SQL).

---

## 14. צ'קליסט UAT בעלים (בלבד)

1. אישור והרצת SQL (preflight → monthly → install → verify).  
2. Preview: התחברות Admin.  
3. `/admin/professional-audit/` — בדיקה על `https://adwrks.co.il`.  
4. ארבעה מודולים חינמיים (כולל PSI אם הוגדר `PAGESPEED_API_KEY` על הענף).  
5. תוצאות + היסטוריה; יציאה והמשך ללא הרצה מחדש של מודולים שהושלמו.  
6. שתי לשוניות — אין כפילות claim אחרי SQL.  
7. אין חיובים בתשלום (DataForSEO/OpenAI כבויים).  

**פעולה נדרשת מהבעלים:** הוספת `PAGESPEED_API_KEY` ל-Preview **לענף זה בלבד** אם חסר ב-Vercel.

---

## 15. GO / NO-GO להתקנת SQL

| | |
|---|---|
| **GO להתקנת SQL** | **כן** — לאחר קריאת preflight, גיבוי, והבנה שהמסד משותף Preview/Production. חבילת SQL + PG integration + GRANTs עברו בדיקה מקומית. |
| **NO-GO ל-merge / Production** | **כן** — עדיין אין UAT מלא אחרי SQL; רגרסיה מלאה לא הושלמה; PSI על Preview עשוי להיות חסר. |
| **NO-GO להפעלת תשלום / DataForSEO** | **כן** — מחוץ ל-scope B2.3. |