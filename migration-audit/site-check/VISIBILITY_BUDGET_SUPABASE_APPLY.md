# Visibility budget — Supabase apply / rollback (adwrks.co.il only)

**Target (exclusive):**

| Field | Value |
|---|---|
| Name | adwrks.co.il |
| Ref | `zdtdypwndphsytdsckto` |

**Verify before any apply:**

```bash
cd web && node scripts/verify-supabase-visibility-target.mjs
```

Host must be `zdtdypwndphsytdsckto.supabase.co`. **Do not** run on Insytix or other projects.

## Objects (from `web/supabase/visibility-budget.sql`)

### Tables

| Table | Purpose |
|---|---|
| `visibility_daily_ledger` | Lane (`prod` / `qa` / `professional`) daily USD micros + pending pool |
| `visibility_tool_daily` | Per tool_id total API spend (all providers) |
| `visibility_provider_daily` | Per-provider daily cap (e.g. `openai`, `dataforseo` audit) |
| `visibility_user_daily` | Visitor check counts (not cookie-only) |
| `visibility_full_check_runs` | Full-check reservation + settlement idempotency |
| `visibility_result_cache` | 6h SERP/API cache payloads |
| `visibility_inflight_requests` | In-flight dedupe per cache key |
| `visibility_api_charges` | Task-id dedupe + audit |
| `visibility_uncertain_charges` | Timeout / ambiguous provider debits |

### RPC (`service_role` only)

- `visibility_consume_visitor_check`
- `visibility_assert_full_check_affordable`
- `visibility_reserve_full_check` (lane + tool + shared pending caps)
- `visibility_settle_full_check`
- `visibility_reserve_micros` / per-call (tests)
- `visibility_acquire_api_slot` / `visibility_release_inflight`
- `visibility_record_api_charge`
- `visibility_reserve_provider_micros` / `visibility_settle_provider_micros` (OpenAI enforcement)
- `visibility_store_cache`
- `visibility_release_micros`
- `visibility_mark_uncertain_charge`

**No changes** to `article_rating_*`.

## Pre-apply backup

1. Supabase Dashboard → Database → Backups — note latest restore point + time (UTC).
2. Optional: `pg_dump` schema-only of `public` for diff (not required for new tables only).

## Compatibility

- **Additive only:** new tables/functions; does not alter existing rating/article tables.
- Safe to apply while site runs **if** `VISIBILITY_BUDGET_STORE` remains `off` until env is ready.

## Apply order (gradual — prevents disabling current tool)

| Step | Vercel / app | Supabase |
|---|---|---|
| 1 | No change | Apply SQL once (owner approval) |
| 2 | `SUPABASE_URL` + `SUPABASE_SECRET_KEY` set; **`VISIBILITY_BUDGET_STORE` unset or `off`** | — |
| 3 | Preview: `VISIBILITY_BUDGET_STORE=memory` or `supabase` + **`VISIBILITY_BUDGET_ENFORCE` off** | Monitor RPC |
| 4 | Production: `VISIBILITY_BUDGET_STORE=supabase`, `VISIBILITY_BUDGET_ENFORCE=on` (approval) | — |
| 5 | Tune caps via env (below) | — |

## Rollback (non-destructive)

1. **Immediate:** `VISIBILITY_KILL_SWITCH=on` — stops paid visibility/AI paths (existing messaging).
2. **Stop ledger writes:** `VISIBILITY_BUDGET_STORE=off` + `VISIBILITY_BUDGET_ENFORCE=off`.
3. **RPC off:** `REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public ...` for `visibility_%` from `service_role` (keeps tables/history).
4. **Do not** `DROP`/`TRUNCATE` without explicit approval.

## Env — Preview (suggested)

```env
VISIBILITY_USAGE_LANE=qa
VISIBILITY_TOOL_ID=qa
VISIBILITY_BUDGET_STORE=supabase
VISIBILITY_BUDGET_ENFORCE=off
VISIBILITY_DAILY_BUDGET_USD=1
VISIBILITY_QA_DAILY_BUDGET_USD=1
VISIBILITY_TOOL_DAILY_BUDGET_USD=1
VISIBILITY_OPENAI_DAILY_BUDGET_USD=1
VISIBILITY_SHARED_PENDING_CAP_USD=2
SEARCH_VISIBILITY_DAILY_LIMIT=2
VISIBILITY_MAX_FULL_CHECKS_PER_DAY=20
BUSINESS_VISIBILITY_BACKLINKS=off
```

## Env — Production (suggested, after approval)

```env
VISIBILITY_USAGE_LANE=prod
VISIBILITY_TOOL_ID=visibility_free
VISIBILITY_BUDGET_STORE=supabase
VISIBILITY_BUDGET_ENFORCE=on
VISIBILITY_DAILY_BUDGET_USD=1
VISIBILITY_TOOL_DAILY_BUDGET_USD=1
VISIBILITY_OPENAI_DAILY_BUDGET_USD=1
VISIBILITY_PROVIDER_BALANCE_RESERVE_USD=1
VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_USD=5
VISIBILITY_SHARED_PENDING_CAP_USD=2
VISIBILITY_KILL_SWITCH=off
BUSINESS_VISIBILITY_BACKLINKS=off
```

Professional runs (future): `VISIBILITY_TOOL_ID=visibility_pro`, `VISIBILITY_USAGE_LANE=professional`.