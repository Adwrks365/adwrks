-- Read-only preflight before professional audit B2.3 install (run in Supabase SQL editor).
select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'agency_check_runs'
) as agency_check_runs_exists;

select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'visibility_daily_ledger'
) as visibility_ledger_exists;

select exists (
  select 1 from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'visibility_reserve_full_check'
) as visibility_reserve_full_check_exists;

select exists (
  select 1 from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'professional_audit_claim_module'
) as professional_audit_claim_already_installed;