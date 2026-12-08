# PR #71 — השלמת Phase A (Draft)

**Branch:** `feat/visibility-shared-budget-dataforseo`  
**PR:** https://github.com/Adwrks365/adwrks/pull/71  
**Commit:** `60a7acc` (Phase A code: `fdfc626`)  
**אימות סופי:** `PR71_FINAL_VERIFICATION_HE.md` (דוח מלא; שינויי אכיפה OpenAI/Backlinks/PG CI בעץ מקומי עד push)

## סיכום מנהלים

- DataForSEO נשאר ספק ראשי; **אין** Scrapingdog / fallback.
- מנגנון תקציב **USD micros** מחובר ל-`dataforseo-live-task`, `search-public-profiles`, ולבדיקה מלאה ב-`/api/business-visibility/`.
- SQL מלא ב-`web/supabase/visibility-budget.sql` (לא הוחל בפרודקשן).
- בדיקות PostgreSQL: סקריפט מוכן; **Docker לא זמין בסביבה** — ראו חסם למטה.
- מסמכי מיפוי/תכנון: עלות OpenAI, יכולות קיימות, ביקורת מקצועית, מפת כלים.

## מנגנון תקציב (מחובר)

| רכיב | קובץ |
|---|---|
| הגדרות / micros | `visibility-budget-config.ts`, `money-micros.ts` |
| ליבה + Supabase RPC | `visibility-budget.ts` |
| הזמנת בדיקה מלאה | `visibility-full-check.ts` → `beginVisibilityFullCheck` / `finalizeVisibilityFullCheck` |
| שער DFS | `visibility-dataforseo-gate.ts` |
| הקשר AsyncLocalStorage | `visibility-check-context.ts` |
| OpenAI נפרד | `visibility-openai-spend.ts` |
| מבקר משותף | `quota.ts` + `visibility_visitor_key` |
| Preflight יתרה | `provider-preflight.ts` + `providerBalancePassesFloor` |
| Kill switch | `VISIBILITY_KILL_SWITCH` → `provider-mode.ts` |

**הגדרות ברירת מחדל (ניתנות ל-override ב-env):** 20 בדיקות מלאות/יום, 2 למבקר/יום, $1/יום prod, $1 QA, התראה ביתרה <$5, רזרבה $1, cache 6h.

## עלות בדיקה (הערכה, ללא קריאות בתשלום)

| | USD |
|---|---|
| טיפוסית (DFS + OpenAI) | ~**0.045** |
| DFS בלבד (טיפוסית) | ~**0.021** |
| DFS מקסימום (addons) | ~**0.031** |
| OpenAI (4 שאילתות + web) | ~**0.024** |

פירוט: `DATAFORSEO_COST_MAP.md`, `OPENAI_VISIBILITY_COST_MAP.md`.

## SQL

- קובץ: `web/supabase/visibility-budget.sql`
- Audit: `npm run audit:visibility-sql`
- החלה: `migration-audit/site-check/VISIBILITY_BUDGET_SUPABASE_APPLY.md` — **רק באישור**

## בדיקות

| בדיקה | תוצאה |
|---|---|
| Unit (`src/lib/**/*.test.ts`) | **248 pass** מקומי (נקה `VERCEL_ENV` לפני mock) |
| Typecheck | Pass |
| Production build | Pass |
| PR68 smoke | `PR68_SMOKE_OK` |
| Google Tags E2E | `E2E_OK` |
| PostgreSQL integration | **חסם:** Docker daemon לא פעיל → `npm run test:visibility-pg` יוצא 2; להריץ עם `VISIBILITY_PG_TEST_URL` או `VISIBILITY_PG_AUTO_DOCKER=1` |

## מסמכים חדשים

- `EXISTING_TOOLS_CAPABILITY_MAP.md`
- `PROFESSIONAL_AUDIT_PLAN.md`
- `FREE_BUSINESS_TOOLS_ROADMAP.md`
- `OPENAI_VISIBILITY_COST_MAP.md`

## תכנית Preview

- Push branch → Vercel Preview אוטומטי.
- Env: `VERCEL_PREVIEW_DATAFORSEO_BUDGET_ENV.md`.
- בדיקה ידנית: בדיקת אתר אחת ללא שליחת ליד אמיתי; `VISIBILITY_BUDGET_STORE=memory` ב-Preview לפני Supabase.

## Rollback

- קוד: revert merge / deploy קודם.
- SQL: גיבוי לפני apply; הפונקציות לא נוגעות ב-`article_rating_*`; ניתן להשאיר טבלאות ולבטל `GRANT` ל-`service_role` במקרה חירום.

## חסמים שנותרו

- Merge / פרודקשן deploy — **לא** ללא אישור.
- החלת SQL על Supabase פרודקשן — **לא** ללא אישור.
- קריאות API בתשלום לוודא אינטגרציה — **לא** ללא אישור.
- הוכחת אטומיות SQL בסביבה מבודדת — דורש PostgreSQL מקומי (Docker או `VISIBILITY_PG_TEST_URL`).

## Preview

קישור Preview יתעדכן ב-GitHub Checks לאחר push לענף.