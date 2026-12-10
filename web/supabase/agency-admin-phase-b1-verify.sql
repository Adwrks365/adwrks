-- Read-only verification after apply (run as privileged user on approved/isolated DB).
select 'agency_admin_profiles' as t, count(*) from public.agency_admin_profiles
union all
select 'agency_leads', count(*) from public.agency_leads
union all
select 'agency_check_runs', count(*) from public.agency_check_runs;

select tablename, rowsecurity
from pg_tables
where schemaname = 'public' and tablename like 'agency_%';

select proname from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and proname like 'agency_admin_%'
order by 1;

select has_table_privilege('anon', 'public.agency_leads', 'select') as anon_can_select_leads;