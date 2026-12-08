# PR #71 — תשתית קיימת מול Preview (ללא החלפת מפתחות)

## איך הוחל SQL בפועל (ללא סודות מקומיים)

| אמצעי | תוצאה |
|---|---|
| **Supabase MCP** (`project-1-NexEstate-*`) | **לא רלוונטי** — פרויקט אחר; לא להשתמש |
| **Supabase CLI** (מחובר לחשבון Adwrks) | **כן** — `supabase link --project-ref zdtdypwndphsytdsckto` + `supabase db query --remote --yes -f supabase/visibility-budget.sql` |
| הרשאות נדרשות בטוקן CLI | `database_write` (ממומש דרך `--yes` על production DB של הפרויקט) |
| סודות בדיסק | **לא נדרשו** — אין העתקת `SUPABASE_SECRET_KEY` ל-`.env.local` |

**אימות אחרי apply (CLI, read-only):**

- `article_rating_*`: 3 טבלאות — ללא שינוי
- `visibility_*`: **9 טבלאות**, **17 פונקציות**
- `anon` → `visibility_reserve_micros`: **false**; `service_role`: **true**
- בדיקת RPC מ-SQL ישיר נדחית (`permission denied`) — **צפוי**: הרצת פונקציות רק דרך `service_role` (כמו ב-Vercel Production)

---

## 1. מפתחות / חיבורים קיימים (לא ליצור מחדש)

כבר מוגדרים ב-Vercel ועובדים ב-**Production** (ואיפה שצוין גם Preview):

| משתנה | סביבות (נכון ל-`vercel env ls`) | הערה |
|---|---|---|
| `SUPABASE_URL` | Production בלבד | אותו פרויקט `zdtdypwndphsytdsckto` |
| `SUPABASE_SECRET_KEY` | Production בלבד | service_role קיים — **לא לסובב** |
| `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` | Production + Preview | DataForSEO קיים |
| `OPENAI_API_KEY` | Production + Preview | OpenAI קיים |
| `SEARCH_VISIBILITY_PROVIDER` | Production + Preview | ספק חי (ערך מוסתר) |
| `SEARCH_VISIBILITY_DAILY_LIMIT` | Production | מכסת מבקר |
| `DATAFORSEO_RESOLVE_POISONED_RESULTS` | Production | תצורת DFS |
| `RESEND_API_KEY`, `LEAD_CONTEXT_SECRET`, וכו' | Production | לא קשור לתקציב visibility |

**אין ליצור פרויקט Supabase חדש, מפתח DataForSEO/OpenAI חדש, או service_role חדש.**

---

## 2. מה חסר רק ב-Preview (סודות קיימים — להרחיב scope)

כדי שמנגנון התקציב יעבוד ב-Preview עם **אותם** מפתחות כמו Production:

| משתנה | פעולה | למה ידנית |
|---|---|---|
| `SUPABASE_URL` | ב-Vercel Dashboard: עריכת המשתנה הקיים → סימון **Preview** (אותו ערך) | ה-CLI לא מציג/מעתיק ערכי Secret; `env pull` מחזיר `[SENSITIVE]` |
| `SUPABASE_SECRET_KEY` | אותו דבר — הוספת **Preview** למשתנה הקיים | בלי זה Preview לא קורא ל-RPC של התקציב |

אופציונלי לפריטט מבקר (אם רוצים parity):

| `SEARCH_VISIBILITY_USAGE_SECRET` / `LEAD_CONTEXT_SECRET` | אם קיים ב-Prod — לשקף ל-Preview באותה שיטה |

**זו לא יצירת מפתח — רק הרחבת אותו Secret לסביבת Preview.**

---

## 3. משתני תקציב חדשים (לא סודות) — הוסף ל-Preview

הוגדרו דרך `vercel env add` (סוג **Config**, Preview בלבד):

- `VISIBILITY_BUDGET_STORE=supabase`
- `VISIBILITY_BUDGET_ENFORCE=on`
- `VISIBILITY_USAGE_LANE=qa`
- `VISIBILITY_TOOL_ID=qa`
- `VISIBILITY_TOOL_DAILY_BUDGET_USD=1`
- `VISIBILITY_QA_DAILY_BUDGET_USD=1`
- `VISIBILITY_OPENAI_DAILY_BUDGET_USD=1`
- `VISIBILITY_SHARED_PENDING_CAP_USD=2`
- `BUSINESS_VISIBILITY_BACKLINKS=off`

ברירות מחדל בקוד מכסות את השאר (`VISIBILITY_MAX_FULL_CHECKS_PER_DAY`, cache, וכו').

**Production:** לא הוגדרו משתני `VISIBILITY_*` חדשים — אכיפת תקציב בלייב עדיין כבויה עד rollout מפורש.

---

## 4. הרשאות להחלת SQL

| שכבה | דרישה |
|---|---|
| Supabase CLI | חשבון עם גישה ל-org של `adwrks.co.il`; טוקן עם `database_write` |
| מסד | `CREATE` על `public`; אין צורך ב-`service_role` בדיסק המקומי ל-apply |
| אחרי apply | רק `service_role` (ה-`SUPABASE_SECRET_KEY` הקיים ב-Vercel) מריץ RPC |
| `anon` / `authenticated` | ללא גישה לטבלאות/פונקציות visibility (נבדק) |

---

## Preview מאובטח עם תשתית קיימת

1. SQL כבר על `zdtdypwndphsytdsckto` (additive).
2. **אתה:** סמן Preview על `SUPABASE_URL` + `SUPABASE_SECRET_KEY` הקיימים (ללא שינוי ערך).
3. Redeploy לענף PR #71.
4. אימות: `npm run qa:preview-visibility-budget` עם env שנמשכו מ-Vercel (אופציונלי) או בדיקת Preview ידנית — **ללא קריאות בתשלום** עד אישור נפרד.

`SEARCH_VISIBILITY_PROVIDER` ב-Preview כבר קיים; וודא שהערך הוא `dataforseo` / live (לא Scrapingdog לנתיב זה).

---

## אימות לאחר הרחבת Supabase ל-Preview (08/12/2026)

| בדיקה | תוצאה |
|---|---|
| `vercel env ls` | `SUPABASE_URL` + `SUPABASE_SECRET_KEY` — **Production + Preview**; כל `VISIBILITY_*` — Preview בלבד |
| פרודקשן `adwrks.co.il` | HTTP **200** (דף בית, יצירת קשר) — גרסת Production נפרדת מ-PR #71 |
| Preview alias PR #71 | HTTP **200** |
| `npm run verify:supabase-rpc-cli` | **SUPABASE_RPC_QA_OK** — lane `qa`, anon חסום, reserve/settle, OpenAI reserve/settle |
| POST ל-`/api/business-visibility` ב-Preview | **401** — כנראה Deployment Protection ב-Vercel (לא בדיקת תשלום) |

**Production:** אין משתני `VISIBILITY_BUDGET_ENFORCE` / `VISIBILITY_BUDGET_STORE` ב-Production — אכיפת תקציב בלייב לא הופעלה.

---

## מה לא בוצע

- Merge / `VISIBILITY_BUDGET_ENFORCE` ב-Production
- קריאות API בתשלום
- סיבוב מפתחות או פרויקט חדש