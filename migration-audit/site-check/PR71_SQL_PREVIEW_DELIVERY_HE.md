# PR #71 — החלת SQL ו-Preview (דוח מסירה)

| | |
|---|---|
| **PR** | https://github.com/Adwrks365/adwrks/pull/71 |
| **Commit HEAD** | `5cfcd0e` |
| **PostgreSQL CI** | https://github.com/Adwrks365/adwrks/actions/runs/48025336360 (`VISIBILITY_PG_INTEGRATION_OK`) |
| **Preview** | https://adwrks-git-feat-visibility-shared-budget-dataforseo-adwrks.vercel.app (נבנה מחדש ל-`5cfcd0e` עם Vercel) |

---

## 1. יישוב רזרבת תקציב

| מקור | ערך קודם | הסבר |
|---|---|---|
| DFS $0.0205 | טיפוסי | async AI + depth 20, **ללא** poisoned כפוי |
| DFS $0.031 | מקס במסמך | 3×$0.0075 + 2×$0.004 עם poisoned |
| סה״כ $0.0445 | טיפוסי + OpenAI $0.024 | לא כלל מקס DFS |

**שינוי בקוד (`5cfcd0e`):**

- `estimateDataForSeoFreeVisibilityCheckMaxMicros` — poisoned + async על כל משימות Live (≈ **$0.0305**).
- `estimateOpenAiVisibilityQueryMaxMicros` — תקרת tokens (ברירת מחדל 8000 in / 4096 out) + buffer web ≈ **$0.047** ל-4 שאילתות.
- **רזרבה מלאה** (`estimateFreeVisibilityCheckReserveMicros`): ≈ **$0.0775**.
- **טיפוסי למסמכים** (`estimateFreeVisibilityCheckTypicalMicros`): ≈ **$0.0445** (ללא שינוי תחושתי למשתמש).
- **מניעת חריגה:** `fullCheckCanAffordAdditionalMicros` חוסם קריאת DFS נוספת מעל הרזרבה; OpenAI נשמר לפי max לפני HTTP; settlement מחזיר surplus.

אין retry אוטומטי ל-DFS בסיס הקוד; timeout → uncertain charge.

---

## 2. אימות פרויקט Supabase

| בדיקה | תוצאה |
|---|---|
| `verify-supabase-visibility-target.mjs` | **לא הורץ בהצלחה בסביבת הסוכן** — אין `SUPABASE_URL` / `DATABASE_URL` ב-`.env.local` או בסביבה; `vercel env pull` מחזיר `[SENSITIVE]` לסודות |
| Ref יעד | `zdtdypwndphsytdsckto` (hardcoded בסקריפטים) |
| SQL destructive | נדחה אוטומטית ב-`audit-supabase-visibility-preapply.mjs` (אין DROP/TRUNCATE) |

**עצירה מבוקרת:** לפי ההנחיה — ללא זהות פרויקט וחיבור DB מאומתים **לא הוחל SQL**.

---

## 3. החלת SQL

| | |
|---|---|
| **סטטוס** | **לא בוצע** (חסם credentials — ראה §2) |
| **קובץ מוכן** | `web/supabase/visibility-budget.sql` |
| **סקריפטים** | `npm run audit:supabase-visibility-preapply` → `apply:visibility-sql` → `verify:visibility-supabase` |

לאחר שתספקו (מקומית בלבד, לא ב-git):

```env
SUPABASE_URL=https://zdtdypwndphsytdsckto.supabase.co
SUPABASE_SECRET_KEY=<service_role>
VISIBILITY_SUPABASE_DB_URL=<postgres direct URI — Session pooler או DB password>
```

---

## 4. Vercel Preview

**לא עודכנו משתנים ב-Vercel מהסוכן** (אין גישה לערכי סוד). רשימה מלאה: `VERCEL_PREVIEW_DATAFORSEO_BUDGET_ENV.md`.

חובה ב-Preview בלבד (ללא Production):

- `SEARCH_VISIBILITY_PROVIDER=dataforseo`
- `VISIBILITY_BUDGET_STORE=supabase`
- `VISIBILITY_BUDGET_ENFORCE=on`
- `VISIBILITY_USAGE_LANE=qa`
- `VISIBILITY_TOOL_ID=qa`
- `VISIBILITY_TOOL_DAILY_BUDGET_USD=1` (תקרה **מצטברת**)
- `VISIBILITY_QA_DAILY_BUDGET_USD=1`, `VISIBILITY_OPENAI_DAILY_BUDGET_USD=1`
- `SUPABASE_URL` + `SUPABASE_SECRET_KEY` (אימות ref)
- **ללא** `VISIBILITY_BUDGET_STORE=memory`

אימות אחרי הגדרה: `npm run qa:preview-visibility-budget` (ללא API בתשלום).

---

## 5. QA Preview ללא תשלום

| בדיקה | תוצאה |
|---|---|
| `preview-visibility-budget-qa.mjs` | **SKIP** (אין Supabase בסביבה) |
| Smoke PR68 / מוקים | `PR68_SMOKE_OK` — ללא `paidApiBrowserside` |
| Backlinks | נשאר חסום ב-free/`qa` בקוד |

---

## 6. מטריצת בדיקות חיות

`PR71_PREVIEW_LIVE_TEST_MATRIX_HE.md` — **מוכן, לא בוצע** (ממתין לאישור תקציב + SQL + Preview env).

אתרים: express-hovalot.co.il, adwrks.co.il, sov-spa.co.il. תקרה מוצעת **$1/יום כולל**.

---

## 7. QA סופי (`5cfcd0e`)

| | |
|---|---|
| Unit | 249 pass |
| PostgreSQL CI | ירוק (run למעלה) |
| SQL audit | OK |
| Typecheck / build | OK |
| PR68 smoke | OK |
| Google Tags queue + E2E | OK |

---

## 8. יתרת ספקים

לא נבדקה (דורש `user_data` / ממשק ספק — לא הופעל כדי להימנע מקריאות שאינן נחוצות).

---

## 9. חסמים שנותרים

1. הזנת סודות Supabase + הרצת שלושת סקריפטי SQL מקומית.
2. הגדרת משתני Preview ב-Vercel (ידנית).
3. `npm run qa:preview-visibility-budget` על Preview לאחר deploy.
4. בדיקות חיות בתשלום — **ממתין לאישור נפרד**.
5. Merge / Production / enforce בפרודקשן — **לא**.

---

## צעדים מיידיים (בעלים)

```bash
cd web
# עם env מאומתים:
node scripts/audit-supabase-visibility-preapply.mjs
node scripts/apply-visibility-budget-sql.mjs
node scripts/verify-visibility-supabase-postapply.mjs
```

ואז Preview env לפי `VERCEL_PREVIEW_DATAFORSEO_BUDGET_ENV.md` ו-redeploy לענף PR.