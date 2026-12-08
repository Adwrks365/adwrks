# Vercel Preview — DataForSEO + shared budget (לא פרודקשן)

| Variable | Required | Notes |
|----------|----------|-------|
| `SEARCH_VISIBILITY_PROVIDER` | yes | `live` |
| `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` | yes | Server only |
| `SUPABASE_URL` / `SUPABASE_SECRET_KEY` | yes | Verify `zdtdypwndphsytdsckto` host |
| `VISIBILITY_BUDGET_ENFORCE` | when SQL applied | `on` |
| `VISIBILITY_DAILY_BUDGET_USD` | optional | `1` (prod lane) |
| `VISIBILITY_QA_DAILY_BUDGET_USD` | optional | `1` (QA lane) |
| `VISIBILITY_USAGE_LANE` | Preview QA | `qa` |
| `VISIBILITY_MAX_FULL_CHECKS_PER_DAY` | optional | `20` |
| `SEARCH_VISIBILITY_DAILY_LIMIT` | optional | `2` |
| `VISIBILITY_PROVIDER_BALANCE_RESERVE_USD` | optional | `1` |
| `VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_USD` | optional | `5` |
| `VISIBILITY_KILL_SWITCH` | optional | `on` stops paid SERP |
| `SEARCH_VISIBILITY_USAGE_SECRET` | recommended | Visitor quota |

**אין** `SCRAPINGDOG_*` בנתיב זה. פרודקשן נשאר DataForSEO ללא שינוי עד אישור.