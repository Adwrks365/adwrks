-- Read-only verify after agency-admin-phase-b1-service-role-leads-grant.sql (zdtdypwndphsytdsckto).
-- Expected: service_role select/insert/update true; delete/truncate false; anon unchanged.

select jsonb_build_object(
  'service_role_agency_leads',
  jsonb_build_object(
    'select', has_table_privilege('service_role', 'public.agency_leads', 'select'),
    'insert', has_table_privilege('service_role', 'public.agency_leads', 'insert'),
    'update', has_table_privilege('service_role', 'public.agency_leads', 'update'),
    'delete', has_table_privilege('service_role', 'public.agency_leads', 'delete'),
    'truncate', has_table_privilege('service_role', 'public.agency_leads', 'truncate')
  ),
  'anon_agency_leads',
  jsonb_build_object(
    'select', has_table_privilege('anon', 'public.agency_leads', 'select'),
    'insert', has_table_privilege('anon', 'public.agency_leads', 'insert'),
    'update', has_table_privilege('anon', 'public.agency_leads', 'update'),
    'delete', has_table_privilege('anon', 'public.agency_leads', 'delete')
  ),
  'authenticated_agency_leads',
  jsonb_build_object(
    'select', has_table_privilege('authenticated', 'public.agency_leads', 'select'),
    'insert', has_table_privilege('authenticated', 'public.agency_leads', 'insert'),
    'update', has_table_privilege('authenticated', 'public.agency_leads', 'update'),
    'delete', has_table_privilege('authenticated', 'public.agency_leads', 'delete')
  ),
  'phase_b1_service_role_table_audit',
  (
    select coalesce(jsonb_agg(row_data order by table_name), '[]'::jsonb)
    from (
      select t.table_name,
        jsonb_build_object(
          'table', t.table_name,
          'svc_select', has_table_privilege('service_role', 'public.' || t.table_name, 'select'),
          'svc_insert', has_table_privilege('service_role', 'public.' || t.table_name, 'insert'),
          'svc_update', has_table_privilege('service_role', 'public.' || t.table_name, 'update'),
          'svc_delete', has_table_privilege('service_role', 'public.' || t.table_name, 'delete'),
          'code_expectation', t.code_expectation
        ) as row_data
      from (values
        ('agency_leads', 'upsert via API after() — SELECT, INSERT, UPDATE required'),
        ('agency_admin_profiles', 'no direct service_role table DML in prod path (recovery uses RPC)'),
        ('agency_check_runs', 'authenticated admin read only — no service_role table DML in code'),
        ('agency_login_attempts', 'service_role RPC only — no table GRANT required')
      ) as t(table_name, code_expectation)
    ) q
  ),
  'phase_b1_login_rpc_service_role',
  jsonb_build_object(
    'login_check', has_function_privilege('service_role', 'public.agency_admin_login_check(text, integer)', 'execute'),
    'login_bump', has_function_privilege('service_role', 'public.agency_admin_login_bump(text, integer, integer)', 'execute'),
    'login_clear', has_function_privilege('service_role', 'public.agency_admin_login_clear(text)', 'execute'),
    'login_prune', has_function_privilege('service_role', 'public.agency_admin_login_prune(integer)', 'execute')
  ),
  'recovery_rpc_service_role',
  has_function_privilege(
    'service_role',
    'public.agency_admin_recovery_eligible_by_email(text, text)',
    'execute'
  ),
  'rls_enabled_agency_leads',
  (
    select c.relrowsecurity
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = 'agency_leads'
  )
) as grant_verify;