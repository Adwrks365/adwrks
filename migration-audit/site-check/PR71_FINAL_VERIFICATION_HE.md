# PR #71 — אימות סופי והכנה לפרסום (ללא merge / SQL / קריאות בתשלום)

| שדה | ערך |
|---|---|
| **PR** | https://github.com/Adwrks365/adwrks/pull/71 |
| **Branch** | `feat/visibility-shared-budget-dataforseo` |
| **Commit HEAD (אימות סופי)** | `a69492d` |
| **ליבת Phase A** | `fdfc626` |
| **Supabase יעד** | `zdtdypwndphsytdsckto` (adwrks.co.il) בלבד |
| **GitHub Actions PG** | https://github.com/Adwrks365/adwrks/actions/runs/48024243777 (`VISIBILITY_PG_INTEGRATION_OK`) |

---

## 1. בדיקות PostgreSQL (אמיתיות)

### מה נדרש

`cd web && npm run test:visibility-pg` מול PostgreSQL 17 מבודד (לא פרודקשן).

### מה בוצע

| סביבה | תוצאה |
|---|---|
| **GitHub Actions** | **ירוק:** Postgres 17 מבודד, run [48024243777](https://github.com/Adwrks365/adwrks/actions/runs/48024243777), לוג: `VISIBILITY_PG_INTEGRATION_OK`. תיקוני CI: יצירת תפקידי `anon`/`authenticated`/`service_role` לפני apply SQL; תיקון חשבון תקרת ספק בבדיקה. |
| **מקומי (Windows)** | עדיין **skip** ללא Docker/Postgres מקומי (לא נדרש לאחר CI ירוק). |

### כיסוי הסקריפט (לאחר push / הרצה עם `VISIBILITY_PG_TEST_URL`)

הסקריפט `web/scripts/visibility-budget-pg.integration.mjs` מאמת בפועל:

- אטומיות הזמנת בדיקה מלאה + idempotency אותו `run_id`
- תקרת כלי (`p_tool_cap`) — חסימת רזרבה גדולה מדי
- הפרדת lane: `prod` / `qa` / `professional`
- cache — `visibility_reserve_micros` עם `charged: false`
- in-flight dedupe + שחרור
- מניעת חיוב כפול לפי `task_id`
- settlement מלא + **מניעת settlement כפול**
- חיוב לא ודאי (`visibility_mark_uncertain_charge`)
- **OpenAI:** `visibility_reserve_provider_micros` לפני / `visibility_settle_provider_micros` אחרי
- תקרת ספק משותפת (שליש רזרבה נחסמת)
- מקביליות מבקר — רק מנצה אחד ב-`p_user_limit: 1`
- מעבר יום (יום `day` / `day2`)
- הרשאות RPC — `anon` **לא** יכול להריץ `visibility_reserve_micros`

הצלחה מדפיסה: `VISIBILITY_PG_INTEGRATION_OK`.

### איך לסגור את החסם

1. הפעלת Docker Desktop **או** הגדרת `VISIBILITY_PG_TEST_URL` למופע Postgres מבודד, **או**
2. **Commit + push** של הענף (כולל workflow) ואימות job ירוק ב-Actions.

---

## 2. אכיפת תקציב OpenAI

### ב-`a69492d` (HEAD)

| מנגנון | התנהגות |
|---|---|
| `withOpenAiVisibilityBudget` | רזרבה דרך `visibility_reserve_provider_micros` **לפני** קריאת OpenAI |
| `settleOpenAiVisibilityCall` | התחשבנות לפי `usage` או הערכה; surplus מוחזר לתקרה |
| `markVisibilityChargeUncertain` | timeout / חיוב לא ודאי |
| `run-model-answer.ts` | כשל רזרבה → `provider_budget_cap` **ללא** קריאת API |
| `estimateOpenAiFullCheckMicros` | נכלל בהזמנת בדיקה מלאה (`runWithVisibilityFullCheckBudget`) — לא מתחילים בדיקה בלי תקציב מספיק להערכת DFS+OpenAI |
| מגבלות | `VISIBILITY_OPENAI_MAX_QUERIES_PER_CHECK`, `VISIBILITY_OPENAI_MAX_INPUT_TOKENS` (ולידציה; **לא** שינוי מודל) |

`visibility_record_provider_micros` נשאר לתאימות; האכיפה העיקרית היא reserve/settle.

### משמעות $1 ליום (ברירות מחדל בקוד)

| משתנה | היקף |
|---|---|
| `VISIBILITY_DAILY_BUDGET_USD` | ספר DFS לפי lane (`visibility_daily_ledger`) — הזמנת בדיקה מלאה |
| `VISIBILITY_OPENAI_DAILY_BUDGET_USD` | תקרה **נפרדת** לספק OpenAI |
| `VISIBILITY_TOOL_DAILY_BUDGET_USD` | תקרה **כוללת** לכל עלויות API של הכלי (DFS + OpenAI + ספקים עתידיים) ב-`visibility_tool_daily` |
| `VISIBILITY_QA_*` | ערוצי QA נפרדים באותו מודל |

**המלצה:** תקרת כלי ציבורית **$1/יום** (`visibility_tool_daily`) — זו התקרה המצטברת; תקרות lane/OpenAI הן **תת-תקרות** (ברירת מחדל $1 כל אחת, לא “$3 נוספים” מעבר לכלי).

### אומדן רזרבה לבדיקה מלאה (לפני התחלה)

| | USD (micros) |
|---|---|
| DFS (worst-case free check) | ~**0.0205** (20 500) |
| OpenAI (4 שאילתות + web) | ~**0.0240** (24 000) |
| **סה״כ רזרבה** | ~**0.0445** (44 500) |

`runWithVisibilityFullCheckBudget` משתמש בסכום זה — בדיקה לא מתחילה אם התקרה היומית/הכלי לא מאפשרת.

---

## 3. הגנת Backlinks (מסלול ציבורי)

| בדיקה | תוצאה (מקומי) |
|---|---|
| `BUSINESS_VISIBILITY_BACKLINKS=on` + `VISIBILITY_TOOL_ID=visibility_free` | `backlinksSummaryEnabled()` → **false** — אין קריאת `backlinks/summary/live` |
| הפעלה | רק `VISIBILITY_TOOL_ID=visibility_pro` + credentials + `BACKLINKS=on` |
| בדיקות | `domain-authority-enable.test.ts` (4 pass), `domain-authority-resilience.test.ts` (מעודכן ל-pro) |

תשתית Backlinks נשמרת לביקורת מקצועית עתידית (Phase B — **לא** התחיל).

---

## 4. מצבי כשל (התנהגות)

| תרחיש | התנהגות צפויה (קוד + smoke) |
|---|---|
| Supabase לא זמין / אין RPC | עם `VISIBILITY_BUDGET_ENFORCE=on` + `VISIBILITY_BUDGET_STORE=supabase` → כשל סגור; ב-preview לעתים `memory` / enforce כבוי |
| תקציב יומי נוצל | דחיית הזמנת בדיקה מלאה / רזרבת ספק — הודעה ידידותית (יישור PR #70) |
| מכסת מבקר | `quota.ts` + RPC `visibility_consume_visitor_check` |
| יתרת DataForSEO נמוכה | `provider-preflight.ts` — חסימה לפני קריאות בתשלום |
| OpenAI לא זמין / חסר מפתח | `missing_api_key` / `unverified` — לא ציון שלילי על נתונים חסרים |
| בדיקה חלקית | smoke `partial_results` / `unusable_results` — לידים לא נשלחים; סריקת אתר ראשית נשמרת |
| עלות לא ניתנת לחישוב | uncertain charge + settlement שמרני |
| Kill switch | `VISIBILITY_KILL_SWITCH=on` → store `off` — ללא קריאות מוגנות בתשלום |

**לא בוצעו** קריאות API בתשלום בשלב זה. `qa-pr68-site-check-smoke.mjs` — `paidApiBrowserside: []`.

---

## 5. תוכנית החלת SQL ב-Supabase

מפורט ב-`migration-audit/site-check/VISIBILITY_BUDGET_SUPABASE_APPLY.md`:

- אימות ref: `web/scripts/verify-supabase-visibility-target.mjs`
- SQL: `web/supabase/visibility-budget.sql` (generator: `write-visibility-budget-sql.mjs`)
- טבלאות/RPC — רשימה מלאה במסמך
- גיבוי לפני apply, תאימות additive, Rollback **ללא** מחיקת היסטוריית שימוש (ביטול GRANT / כיבוי env)
- סדר הפעלה הדרגתי: apply SQL → `VISIBILITY_BUDGET_STORE=off` → בדיקות → הפעלת enforce + store

**לא הוחל SQL בחי.**

---

## 6. QA (`a69492d`, 8 דצמ׳ 2026)

| בדיקה | תוצאה |
|---|---|
| Unit `src/lib/**/*.test.ts` | **248 pass** (`VERCEL_ENV` מנוקה) |
| `visibility-openai-budget.test.ts` | pass (מקומי) |
| `npm run audit:visibility-sql` | `VISIBILITY_SQL_AUDIT ok` |
| `npx tsc --noEmit` | pass |
| `npm run build` | pass |
| PR68 smoke | `PR68_SMOKE_OK` |
| Google Tags queue | `QUEUE_OK` |
| Google Tags E2E | `E2E_OK` |
| PostgreSQL integration | **OK ב-CI** (§1) |

### GitHub / Vercel (`a69492d`)

| בדיקה | מצב |
|---|---|
| `visibility-budget-pg` | **Success** |
| Vercel Preview | **Success** (מתאים ל-HEAD) |

**Preview:** https://adwrks-git-feat-visibility-shared-budget-dataforseo-adwrks.vercel.app

---

## 7. עלות בדיקה (הערכה, ללא קריאות חיות)

| | USD |
|---|---|
| טיפוסית (DFS + OpenAI) | ~**0.045** |
| DFS טיפוסית / מקס | ~**0.021** / ~**0.031** |
| OpenAI (~4 שאילתות + web) | ~**0.024** |
| תקרה יומית מומלצת לכלי ציבורי | **$1** (כל הספקים) |

---

## 8. מסמכי תכנון (Phase B)

| מסמך | סטטוס |
|---|---|
| `EXISTING_TOOLS_CAPABILITY_MAP.md` | קיים |
| `PROFESSIONAL_AUDIT_PLAN.md` | קיים |
| `FREE_BUSINESS_TOOLS_ROADMAP.md` | קיים |
| `DATAFORSEO_COST_MAP.md` | קיים |
| `OPENAI_VISIBILITY_COST_MAP.md` | עודכן (אכיפה + תקרות) |
| `VISIBILITY_BUDGET_SUPABASE_APPLY.md` | עודכן |

**לא התחיל:** ממשק מנהלים, ביקורת מקצועית, Phase B.

---

## 9. תוכנית הפעלה הדרגתית (לאחר אישור)

1. Merge PR (מחוץ לטווח דוח זה).
2. Apply SQL ב-`zdtdypwndphsytdsckto` + גיבוי.
3. Preview: `VISIBILITY_BUDGET_STORE=supabase`, `VISIBILITY_BUDGET_ENFORCE=on`, תקרות $1.
4. ניטור ledger / uncertain charges.
5. Production deploy רק לאחר PG ירוק ב-CI ואימות Preview.

## Rollback

- **קוד:** deploy קודם; `VISIBILITY_KILL_SWITCH=on` או `VISIBILITY_BUDGET_STORE=off`.
- **SQL:** אין מחיקת נתוני שימוש; ביטול הרשאות RPC ל-`service_role` בחירום; טבלאות יכולות להישאר.

---

## 10. חסמים שנותרים

| חסם | פירוט |
|---|---|
| **PostgreSQL בפועל** | Docker daemon כבוי מקומית; CI PG ממתין ל-push של workflow + SQL מעודכן |
| **OpenAI אכיפה ב-production-preview** | קוד אכיפה לפני קריאה **לא** ב-`60a7acc` — דורש commit/push |
| **Backlinks guard** | idem — במקומי בלבד עד push |
| Merge / deploy פרודקשן | **עצירה מפורשת** עד אישור בעלים |
| החלת SQL חי | **לא** |
| קריאות API בתשלום | **לא** |
| PR #69 | נשאר Draft; DataForSEO ספק ראשי |

---

## פעולה מומלצת הבאה (דורש אישור)

1. Commit + push של שינויי אימות סופי (OpenAI reserve, tool daily, backlinks, PG workflow, בדיקות).
2. אימות job `visibility-budget-pg` ירוק ב-GitHub.
3. עדכון SHA בדוח ו-PR body — **ללא merge**.