# PR — Visibility Tool: API Budget Protection

## Summary

- **Per browser:** existing signed cookie (`SEARCH_VISIBILITY_DAILY_LIMIT`, default 1/day).
- **Site-wide:** up to `VISIBILITY_GLOBAL_DAILY_REPORTS` (default 20) paid reports per UTC day.
- **Spend cap:** `VISIBILITY_DAILY_SPEND_CAP_USD` (default **$5**) — atomic reserve before live DataForSEO / OpenAI; settle or release after the run.
- **Storage:** Supabase Postgres RPC (same project as article ratings) — shared across Vercel instances. `VISIBILITY_BUDGET_STORE=memory` for local/tests.

## Storage (existing vs new)

| Option | Status | Cost |
|--------|--------|------|
| **Supabase Postgres — dedicated ADWRKS project** | Use `VISIBILITY_BUDGET_SUPABASE_*` env vars. **Do not** use Insytix ref `wogiywmqsluwqpacmeca`. Apply `web/supabase/migrations/20261205120000_visibility_budget.sql` once on that project only. | Included in Supabase plan; no new vendor. |
| In-memory (`VISIBILITY_BUDGET_STORE=memory`) | Dev/tests only — not safe for multi-instance Production. | $0 |
| Vercel KV / Upstash Redis | Not added — would be a new paid add-on (~$$/mo) without reuse benefit. | Defer unless Supabase unavailable. |

## Before enabling live providers in Production

1. Run SQL migration on the Supabase project.
2. Set `VISIBILITY_BUDGET_STORE=supabase` (default on Vercel).
3. Keep `BUSINESS_VISIBILITY_BACKLINKS=live` **off** until spend cap validated; backlinks summary reserve is already included in estimates when enabled.
4. Optional admin: `GET /api/internal/visibility-budget/` with `Authorization: Bearer $VISIBILITY_BUDGET_ADMIN_SECRET`.

## API routes gated (live / paid)

- `POST /api/business-visibility/`
- `POST /api/search-visibility/` (live mode)

Initial **site scan** (`POST /api/site-check/`) unchanged. Quota exhaustion still surfaces **manual visibility request** with scan lead context.

## Tests

```bash
cd web && npx tsx --test "src/lib/visibility-budget/**/*.test.ts"
```

Covers parallel acquire, site report cap, spend cap, storage failure (503, no paid call), release/finalize.

## Not in scope (per owner lock)

- Report UI design, location codes, ranking/SERP logic, Google Ads tags/campaigns.
- Merge, live backlinks activation, or paid provider smoke.