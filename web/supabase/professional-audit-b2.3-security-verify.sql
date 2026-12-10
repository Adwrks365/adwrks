-- Read-only security verify (Supabase SQL editor). Mirrors recovery RPC audit style.

select p.proname,
  exists (
    select 1 from unnest(coalesce(p.proconfig, array[]::text[])) c where c like 'search_path=%'
  ) as empty_search_path
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname like 'professional_audit_%'
order by p.proname;

select has_function_privilege('anon', 'public.professional_audit_claim_module(uuid,text,integer)', 'execute') as anon_claim;
select has_function_privilege('authenticated', 'public.professional_audit_claim_module(uuid,text,integer)', 'execute') as auth_claim;
select has_function_privilege('service_role', 'public.professional_audit_claim_module(uuid,text,integer)', 'execute') as service_claim;

select has_table_privilege('anon', 'public.professional_audit_idempotency', 'select') as anon_idem_select;
select has_table_privilege('anon', 'public.visibility_monthly_ledger', 'select') as anon_monthly_select;