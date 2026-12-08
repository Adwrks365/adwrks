# Visibility budget — Supabase apply / rollback (adwrks.co.il)

**Target project ref:** `zdtdypwndphsytdsckto` (name: adwrks.co.il)

Before any apply:

1. Run `node scripts/verify-supabase-visibility-target.mjs` with production/preview `SUPABASE_URL` loaded — host must be `zdtdypwndphsytdsckto.supabase.co`.
2. Confirm this is the same project as article ratings (`article_rating_*` tables). **Do not** run against Insytix (`wogiywmqsluwqpacmeca`) or other org projects.
3. Dashboard backup: Project → Database → Backups (note latest restore point).

## Apply (only after explicit owner approval)

1. Open SQL editor on project `zdtdypwndphsytdsckto`.
2. Paste and run `web/supabase/visibility-budget.sql` in one transaction if your workflow supports it.
3. Verify grants (service_role only):

```sql
select routine_name, grantee
from information_schema.routine_privileges
where routine_schema = 'public'
  and routine_name like 'visibility_%';
```

4. Smoke RPC (service role key in a local script, not in git):

- `visibility_peek_visitor_usage` with dummy user key
- `visibility_assert_full_check_affordable` with small estimate

## Rollback (non-destructive)

1. Vercel: `VISIBILITY_KILL_SWITCH=on` or unset `SEARCH_VISIBILITY_PROVIDER=scrapingdog`.
2. Optional: `REVOKE EXECUTE` on visibility RPCs from `service_role` to stop spending while keeping ledger/history.
3. **Do not** `DROP TABLE` / `TRUNCATE` unless explicitly approved — preserves audit and uncertain-charge rows.

## Objects created

- Tables: `visibility_daily_ledger`, `visibility_user_daily`, `visibility_result_cache`, `visibility_uncertain_charges`
- RPC: `visibility_consume_visitor_check`, `visibility_peek_visitor_usage`, `visibility_assert_full_check_affordable`, `visibility_reserve_credits`, `visibility_store_cache`, `visibility_release_credits`, `visibility_mark_uncertain_charge`

No changes to `article_rating_*`.