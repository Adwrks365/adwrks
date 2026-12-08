# Vercel Preview — DataForSEO + shared budget (לא פרודקשן)

| Variable | Required | Notes |
|----------|----------|-------|
| `SEARCH_VISIBILITY_PROVIDER` | yes | `dataforseo` (לא Scrapingdog) |
| `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` | yes | Server only |
| `SUPABASE_URL` | yes | Host חייב `zdtdypwndphsytdsckto.supabase.co` |
| `SUPABASE_SECRET_KEY` | yes | service_role — שרת בלבד, ללא `NEXT_PUBLIC_` |
| `VISIBILITY_BUDGET_STORE` | yes | `supabase` — **ללא** `memory` fallback ב-Preview מאומת |
| `VISIBILITY_BUDGET_ENFORCE` | yes | `on` |
| `VISIBILITY_USAGE_LANE` | yes | `qa` |
| `VISIBILITY_TOOL_ID` | yes | `qa` (מסלול Preview) |
| `VISIBILITY_TOOL_DAILY_BUDGET_USD` | yes | `1` או `1.0` (= **דולר אחד**; PR #71+) |
| `VISIBILITY_QA_DAILY_BUDGET_USD` | yes | `1` (= דולר; lane QA) |
| `VISIBILITY_OPENAI_DAILY_BUDGET_USD` | yes | `1` (תת-תקרה OpenAI) |
| `VISIBILITY_SHARED_PENDING_CAP_USD` | yes | `2` |
| `OPENAI_API_KEY` | if AI live | שרת בלבד |
| `VISIBILITY_MAX_FULL_CHECKS_PER_DAY` | optional | `20` |
| `SEARCH_VISIBILITY_DAILY_LIMIT` | optional | `2` |
| `VISIBILITY_PROVIDER_BALANCE_RESERVE_USD` | optional | **`0.05`** ב-QA כשיתרת DataForSEO &lt; $1 (ברירת מחדל בקוד: `1.0`) |
| `VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_USD` | optional | `5` |
| `VISIBILITY_KILL_SWITCH` | optional | `on` עוצר SERP בתשלום |
| `BUSINESS_VISIBILITY_BACKLINKS` | optional | `off` (גם אם `on` — חסום ב-`visibility_free`) |
| `SEARCH_VISIBILITY_USAGE_SECRET` | recommended | מכסת מבקר משותפת |

**החלה מקומית של SQL (פעם אחת):** `VISIBILITY_SUPABASE_DB_URL` או `DATABASE_URL` (postgres direct) — **לא** לפרודקשן DB אחר.

```bash
cd web
node scripts/audit-supabase-visibility-preapply.mjs
node scripts/apply-visibility-budget-sql.mjs
node scripts/verify-visibility-supabase-postapply.mjs
```

**אין** `SCRAPINGDOG_*`. **אין** שינוי משתני Production ב-Vercel.