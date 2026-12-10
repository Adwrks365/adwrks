# PR #80 — SQL Security & Preview Readiness

**Branch:** `feat/phase-b2-professional-audit-foundation`  
**Baseline:** `ff1680a`  

## RPC hardening (B1 recovery pattern)

- All new `SECURITY DEFINER` functions use `SET search_path = ''`.
- Tables/functions referenced as `public.*`; time/UUID/JSON helpers via `pg_catalog.*` where required.
- `coalesce` / `greatest` remain SQL-built-ins (not `pg_catalog.*`).
- `REVOKE` per role (`public`, `anon`, `authenticated`); `GRANT` minimal `service_role` only.
- Verify: `web/supabase/professional-audit-b2.3-security-verify.sql`
- Integration: `npm run test:professional-audit-b23-pg` (+ privilege + signature checks).

## Monthly budget SQL

- Does **not** replace any `visibility_*` RPC (`audit-professional-audit-sql-package.mjs`).
- Integration asserts `visibility_reserve_full_check` signature unchanged after monthly apply.
- `visibility-budget-pg.integration.mjs` — **PASS** (public $1/day, lanes, settlement).
- Rollback files: **no** `DELETE` on `agency_check_runs`, `visibility_daily_ledger`, reservations, or CRM.

## Install / rollback order

1. `professional-audit-owner-preflight.sql`  
2. `professional-audit-budget-monthly.sql`  
3. `professional-audit-b2.3-install.sql`  
4. `professional-audit-b2.3-verify.sql` + `professional-audit-b2.3-security-verify.sql`  

**Rollback:** `professional-audit-b2.3-rollback.sql` → `professional-audit-budget-monthly-rollback.sql`

## Regression (local prod build :3458)

`npm run qa:pr80-regression-serial` — see commit notes for PASS list.

**Admin CRM / login / recovery (isolated Docker QA):** `npm run qa:agency-stack` + `qa:pr74-admin-e2e` — **NOT** in serial (separate stack).

## PageSpeed Preview

`PAGESPEED_API_KEY` — set on branch via `node scripts/setup-pr80-preview-env.mjs` when `ADWRKS_PAGESPEED_FOR_PREVIEW_SETUP` or `.env.local` has key (Vercel CLI cannot pull Production secrets). Probe: `QA_PREVIEW_URL=… node scripts/qa-pr80-preview-pagespeed-probe.mjs`