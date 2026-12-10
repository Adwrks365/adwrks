-- Post-apply verification (read-only semantics; safe to run in SQL Editor).
-- Expected: function exists, service_role may execute, anon/authenticated may not.

select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as args,
  p.prosecdef as security_definer,
  p.proconfig as config,
  (p.proconfig is not null and exists (
    select 1 from unnest(p.proconfig) c where c like 'search_path=%'
  )) as has_search_path_config
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'agency_admin_recovery_eligible_by_email';

select
  grantee,
  privilege_type
from information_schema.routine_privileges
where routine_schema = 'public'
  and routine_name = 'agency_admin_recovery_eligible_by_email'
order by grantee, privilege_type;

-- Permission probes (should error for anon/authenticated when run as those roles via PostgREST;
-- in SQL Editor as postgres you will see grants below — use application layer or integration test for deny).

-- Dry-run boolean probes (no email leak in result; use fake email):
select public.agency_admin_recovery_eligible_by_email(
  'nonexistent-recovery-probe@invalid.local',
  'preview'
) as expect_false;