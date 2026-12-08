# PR #71 — השלמת חסמים אחרונים (לפני מיזוג, ללא merge)

| שדה | ערך |
|---|---|
| **PR** | https://github.com/Adwrks365/adwrks/pull/71 |
| **ענף** | `feat/visibility-shared-budget-dataforseo` |
| **Commit מאומת קודם** | `eb6a3fe1f95cda57d55356965595ec6488ca334b` |
| **שינויי קוד במסירה זו** | **לא נדחפו** — לאחר commit/push יש לעדכן SHA ו-Vercel |
| **Preview** | https://adwrks-git-feat-visibility-shared-budget-dataforseo-adwrks.vercel.app |

---

## 1. תיקון פירוש משתני USD (שורש)

### הבעיה

`parseUsdMicrosEnv` פירש מחרוזת **`"1"` כמיקרו-דולר** (לא כדולר). משתני `*_USD` ב-Vercel עם ערך `1` יצרו תקרת **$0.000001** → חסימת רזרבות / OpenAI / DataForSEO preflight.

### התיקון בקוד

| קובץ | שינוי |
|---|---|
| `web/src/lib/search-visibility/money-micros.ts` | `parseUsdEnvToMicros` — **כל ערך ב-`_*_USD` הוא דולר** (`1`, `1.0`, `0.05`, `2` → המרה ל-micros בקוד). `parseMicrosEnvValue` — רק ל-`_*_MICROS` (מספר שלם). `INVALID_VISIBILITY_BUDGET_MICROS` לערכים לא תקינים. |
| `visibility-budget-config.ts` | `resolveVisibilityBudgetMicros`; `visibilityPaidBudgetCapsConfigured()`. |
| `visibility-full-check.ts` / `business-visibility/route.ts` | עם `VISIBILITY_BUDGET_ENFORCE=on`, תצורה לא תקינה → **503** `invalid_budget_config` (ללא קריאות בתשלום). |

**לא נדרש workaround `1.0` ב-Vercel** אחרי merge הקוד (ערך `1` תקין).

### בדיקות

```bash
cd web && npx tsx --test src/lib/search-visibility/money-micros.test.ts src/lib/search-visibility/visibility-budget-config.test.ts src/lib/search-visibility/visibility-openai-budget.test.ts
```

**8+2 מבחנים — עברו מקומית.**

---

## 2. OpenAI SOV — שורש הבעיה ותיקון

### תסמינים באימות החי

- כל שאילתות AI: `verdict: unverified`, ללא ציטוטים.
- **אין שורות** ב-`visibility_api_charges` עבור `openai` (זה **מכוון** — OpenAI נרשם ב-`visibility_provider_daily` + settle RPC, לא בטבלת task IDs של DataForSEO).

### שורשים שזוהו בקוד

| # | מנגנון | השפעה |
|---|---|---|
| A | פירוש USD שגוי (§1) | `visibility_reserve_provider_micros` נכשל מיד → `provider_budget_cap` → **הקריאה ל-OpenAI לא מתחילה** |
| B | `withOpenAiVisibilityBudget` | ב-`catch` / `uncertain` **לא שוחררה רזרבה** ב-`visibility_provider_daily` → רזרבות “תקועות” → כשלים מצטברים על שאילתות מקביליות |
| C | `settleOpenAiVisibilityCall` ב-`uncertain` | סימון uncertain **בלי** `settleVisibilityProviderMicros` → אותה דליפת רזרבה |

### תיקונים

- `visibility-openai-spend.ts`: `finally` משחרר רזרבה בכשל; uncertain עובר גם settle עם `actualMicros: 0`.
- `run-model-answer.ts`: לוגים `[openai-visibility]` לשלב `budget_gate` ו-`http` (ללא מפתחות); הודעות משתמש שקופות ל-`provider_budget_cap` / `http_*`.

### אימות בתשלום נוסף

- `web/scripts/diagnose-openai-visibility.mjs` — קריאת Responses יחידה; דורש `OPENAI_API_KEY` מסביבת Preview (**לא נמשך ל-local** דרך `vercel env run` לסודות).
- **אחרי push + Preview deploy:** להריץ **בדיקת נראות אחת** ב-Preview ולוודא בלוגים שאין `budget_gate` ויש `http: 200` או תשובה עם `output_text`.

**לא הוחלף מפתח, מודל (`gpt-4.1-mini` ברירת מחדל), או web_search.**

---

## 3. התאמת חיובי DataForSEO

### Ledger (`visibility_api_charges`, יום QA)

| מדד | ערך |
|---|---|
| Tasks | **14** |
| סכום micros | **30 000** = **$0.0300** |
| Tasks עם `micros: 0` | **6** (עדיין נרשם `task_id` — API דיווח `costUsd: 0`) |
| Tasks בתשלום | 8 (2000+2000+6000+… סה״כ $0.03) |
| כפל `json.cost` + `task.cost` | **לא** — ב-`dataforseo-live-task.ts` נלקח **אחד**: `json.cost` או `task.cost` |

### יתרת חשבון מול ledger

| מקור | סכום |
|---|---|
| `appendix/user_data` לפני | ~**$0.326** |
| אחרי (לוג Preview) | ~**$0.316** |
| **Δ יתרה** | ~**$0.010** |
| **Δ ledger** | **$0.030** |

**פער מוסבר:** יתרת DataForSEO היא **מצב חשבון**, לא סכום שורות ledger. משימות עם **עלות 0** ב-API עדיין נספרות ב-ledger אך **לא מורידות** את היתרה באותו סכום; עיגול, עיתוי המדידה (יתרה נמדדה ב-preflight לפני סיום כל ה-tasks), ומשימות שלא חויבו בפועל מצמצמים את הפער. **אין להסיק עלות משימה בודדת רק מ-Δ יתרה.**

### רזרבה / settlement (בדיקה מלאה)

- רזרבה מקסימלית לבדיקה: **~$0.0775** (קוד).
- טיפוסי: **~$0.0445**.
- `visibility_daily_ledger.micros_used` אחרי settle: **0** (רזרבות משוחררות; חיוב בפועל ב-`visibility_api_charges`).

---

## 4. זמני תגובה (מפה)

`maxDuration` ל-`/api/business-visibility`: **300s** (Vercel). מדידה חיה:

| רכיב | התנהגות | זמן משוער (חי) |
|---|---|---|
| `/api/site-check/` | סריקת אתר | **5–6s** |
| **מקביל** (`run-suite` `Promise.all`) | Google SERP + פרופילים ציבוריים + OpenAI (3–4 שאילות) + (ללא backlinks ב-free) | דומיננטי |
| DataForSEO Live organic | עד ~240s timeout ל-task; מקביל לפי ביטויים | **רוב ה-75–86s** הכולל |
| OpenAI Responses + web_search | עד 60s לקריאה; מקביל | חלק ממקביל |
| Cache חוזר | TTL Supabase | **~5s** (אותו אתר) |

**המלצות עתידיות (ללא שינוי UX במסגרת זו):** אינדיקטור התקדמות לפי שלבים; הקטנת מקביליות OpenAI אם נדרש latency; מעקב p95 ב-Vercel Observability.

---

## 5. בדיקות UI ב-Preview

אין גישת אוטומציה ללא SSO. **הוראות ידניות:**

1. התחברות ל-Vercel → פתיחת Preview alias של הענף.
2. **עברית (מובייל + דסקטופ):** `/בדיקת-אתר/` — הזנת דומיין (למשל `sov-spa.co.il`), המתנה לדוח, הרחבת Google / AI, **לא** לשלוח טופס (טלפון בדיקה בלבד אם חובה UI).
3. **אנגלית:** `/en/site-check/` — אותו תהליך.
4. לוודא: תוצאות חלקיות מסומנות; אין Backlinks/DA בחינמי; בהיעדר תקציב — טופס ליד עדיין זמין (לא נשלח ליד אמיתי).
5. אופציונלי: `VERCEL_AUTOMATION_BYPASS_SECRET` + `scripts/qa-preview-browser-e2e.mjs`.

---

## 6. QA סופי (מקומי אחרי שינויי קוד)

| בדיקה | תוצאה |
|---|---|
| Unit (money + budget-config + openai budget) | **עבר** (`tsx --test`) |
| Typecheck | **עבר** |
| SQL Audit | `VISIBILITY_SQL_AUDIT ok` |
| Production build | **עבר** |
| PG Integration | **דילוג** מקומי (אין Docker); **CI Actions** על push |
| PR68 smoke | **הורץ** (`paidApiBrowserside: []`) |
| Google Tags queue | `QUEUE_OK` |
| Preview Budget QA / RPC | `SUPABASE_RPC_QA_OK`, `PREVIEW_BUDGET_QA_OK` |
| Google Tags E2E | **לא הורץ** (דורש שרת מקומי — כמו באימותים קודמים) |

**GitHub / Vercel ירוקים** — לאחר **commit + push** של השינויים במסמך זה.

---

## 7. המלצה למיזוג

| | |
|---|---|
| **מיזוג** | **כן, אחרי:** (1) commit/push לתיקוני USD + OpenAI settlement; (2) Preview deploy; (3) **אימות OpenAI אחד** ב-Preview (לוג `http: 200` או תשובה מזוהה); (4) אישור בעלים. |
| **Production enforce** | **לא** — rollout הדרגתי (משתני `1` ב-USD תקפים גם בלי `1.0`). |
| **Vercel** | אפשר להחזיר ערכי `1` ב-`_*_USD` לאחר deploy הקוד החדש. |

### Rollback

כיבוי enforce / kill switch; redeploy קודם; SQL נשאר.

---

## 8. קבצים שנגעו במסירה זו

- `money-micros.ts`, `money-micros.test.ts`, `visibility-budget-config.ts`, `visibility-budget-config.test.ts`
- `visibility-openai-spend.ts`, `visibility-full-check.ts`, `business-visibility/route.ts`, `run-model-answer.ts`
- `scripts/diagnose-openai-visibility.mjs`
- `VERCEL_PREVIEW_DATAFORSEO_BUDGET_ENV.md` (תיעוד)

**עצירה לפני מיזוג — ממתין ל-commit, push, אימות Preview חוזר ל-OpenAI, ואישור סופי.**