select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'professional_audit_report_share'
) as table_ok;

select has_table_privilege('service_role', 'public.professional_audit_report_share', 'insert') as service_insert;
select has_table_privilege('anon', 'public.professional_audit_report_share', 'select') as anon_select;

select proname, prosecdef, proconfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in (
  'professional_audit_resolve_share',
  'professional_audit_touch_share',
  'professional_audit_public_share_rate'
);

select has_table_privilege('anon', 'public.professional_audit_public_share_rate', 'select') as anon_rate_select;

select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'professional_audit_report_delivery'
) as delivery_table_ok;

select has_table_privilege('anon', 'public.professional_audit_report_delivery', 'select') as anon_delivery_select;