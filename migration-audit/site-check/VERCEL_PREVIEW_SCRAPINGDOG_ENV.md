# Vercel Preview — Scrapingdog pilot env (server-only)

Set on **Preview** only. Do **not** change Production until explicit approval.

| Variable | Required | Example / notes |
|----------|----------|-----------------|
| `SEARCH_VISIBILITY_PROVIDER` | yes | `scrapingdog` |
| `SCRAPINGDOG_API_KEY` | yes | Preview-only key; never reuse in prod |
| `SUPABASE_URL` | yes | Must resolve to `zdtdypwndphsytdsckto.supabase.co` — verify with `verify-supabase-visibility-target.mjs` |
| `SUPABASE_SECRET_KEY` | yes | Service role / secret key (server only) |
| `VISIBILITY_BUDGET_STORE` | yes | Omit or leave unset so Supabase is used when URL+key exist; use `memory` only in local tests |
| `VISIBILITY_USAGE_LANE` | yes for QA | `qa` → 500 credit/day cap; omit for `prod` lane on shared Preview project |
| `VISIBILITY_DAILY_CREDIT_CAP` | optional | `2000` (prod lane) |
| `VISIBILITY_QA_DAILY_CREDIT_CAP` | optional | `500` |
| `VISIBILITY_MAX_FULL_CHECKS_PER_DAY` | optional | `20` |
| `SEARCH_VISIBILITY_DAILY_LIMIT` | optional | `2` per visitor |
| `VISIBILITY_CREDIT_RESERVE` | optional | `500` minimum provider balance after top-up |
| `VISIBILITY_PROVIDER_LOW_BALANCE_ALERT` | optional | `2500` |
| `VISIBILITY_KILL_SWITCH` | optional | `on` disables paid SERP |
| `SEARCH_VISIBILITY_USAGE_SECRET` | recommended | Signed visitor quota cookie |
| `VISIBILITY_ALERT_WEBHOOK` | optional | Admin alerts (no secrets in payload) |

**Not required on Preview for free-check backlinks:** keep `BUSINESS_VISIBILITY_BACKLINKS` off.

**Production unchanged:** `SEARCH_VISIBILITY_PROVIDER` stays `live`/DataForSEO; no redeploy without approval.