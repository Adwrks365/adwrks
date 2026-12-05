# PR #55 — Budget Protection Safety Review

**Status:** Open — no merge, no production migration, no paid provider calls.

## 1. Supabase permissions (migration)

File: `web/supabase/migrations/20261205120000_visibility_budget.sql`

- `REVOKE ALL` on tables + functions from `PUBLIC`, `anon`, `authenticated`.
- `GRANT` tables + `EXECUTE` on RPCs to **`service_role` only**.
- RLS enabled; policies scoped **`to service_role`** only.
- Functions: `security definer`, `search_path = pg_catalog, public`.
- Input validation: `NULL` day / reservation id, negative args, `max_reports = 0` with positive delta.

**Verify after apply (local or staging ADWRKS project):**

```sql
-- as postgres superuser
select has_function_privilege('anon', 'public.visibility_budget_acquire(date,integer,numeric,integer,numeric)', 'execute');  -- expect false
select has_table_privilege('anon', 'public.visibility_budget_daily', 'select');  -- expect false
```

Integration runner (local Postgres only):

```bash
cd web && npm install pg --save-dev
psql "$DATABASE_URL" -f supabase/migrations/20261205120000_visibility_budget.sql
node scripts/visibility-budget-sql.integration.mjs
```

## 2. Project separation (critical)

| Project | Ref | Budget tables |
|---------|-----|----------------|
| **Insytix** | `wogiywmqsluwqpacmeca` | **BLOCKED** in code |
| **ADWRKS visibility** | Set via `VISIBILITY_BUDGET_SUPABASE_PROJECT_REF` | **Only here** |

Use **separate env vars** (not shared `SUPABASE_URL` with Insytix):

- `VISIBILITY_BUDGET_SUPABASE_URL`
- `VISIBILITY_BUDGET_SUPABASE_SECRET_KEY`
- `VISIBILITY_BUDGET_SUPABASE_PROJECT_REF` (required on Vercel Production/Preview)

Article ratings may keep existing `SUPABASE_URL`; visibility budget must not run against Insytix.

**Create a new Supabase project for ADWRKS visibility** if one does not exist yet, then apply migration there only.

## 3. Spend settlement rules (app)

- **Release:** only when `paidCallsAttempted === false`.
- **Unknown cost after paid calls:** `finalize` with **full reservation** (conservative), not release.
- **Known cost:** `finalize` with actual USD; **no cap** at reservation — overrun stored + `[visibility-budget-admin] overrun_alert`.
- **Idempotent** `finalize` / `release` (including **$0** commits).

Components in reserve estimate (independent flags):

- Organic SERP (live)
- OpenAI (live)
- Public profile SERP (DataForSEO credentials)
- Backlinks summary (`BUSINESS_VISIBILITY_BACKLINKS=live`)

## 4. Bypass prevention

- `usesPaidVisibilityProviders()` true when **any** of the above can run.
- Invalid env caps / `VISIBILITY_BUDGET_STORE=memory` on Vercel → **503**, no paid calls.
- Public `GET /api/search-visibility/` — no dollar amounts / site counters (only `budgetEnforced` boolean for live).
- Admin: `GET /api/internal/visibility-budget/` — **`VISIBILITY_BUDGET_ADMIN_SECRET` Bearer only** (no query param, no fallback secrets).

## 5. Unit tests

```bash
cd web && npx tsx --test "src/lib/visibility-budget/**/*.test.ts"
```

Covers: parallel acquire, caps, overrun, idempotent finalize/release, blocked Insytix ref, conservative settlement, production memory store rejection.

## 6. Quota UX (unchanged)

- `POST /api/site-check/` — not gated by provider budget.
- `daily_limit` / `site_daily_limit` / `budget_exhausted` → same manual visibility lead path (`visibilityQuotaUserMessage`).

## 7. Deployment checklist (when approved — not now)

1. Create / select **ADWRKS-only** Supabase project; note ref.
2. Apply `20261205120000_visibility_budget.sql` on that project **only**.
3. Vercel env: `VISIBILITY_BUDGET_*` + `VISIBILITY_BUDGET_ADMIN_SECRET`.
4. Confirm `GET /api/internal/visibility-budget/` with Bearer (404 without).
5. Run SQL integration script against staging DB clone.
6. Enable live providers only after budget store reports `configOk: true`.

**Still off:** `BUSINESS_VISIBILITY_BACKLINKS=live`, Google Ads changes, production migration, merge.