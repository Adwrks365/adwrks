-- Read-only Phase B1 privilege audit (compare DB grants vs server code paths).
-- Safe to run anytime on zdtdypwndphsytdsckto production (no mutations).

select jsonb_build_object(
  'generated_for', 'phase_b1_crm_hotfix_audit',
  'tables',
  (
    select coalesce(jsonb_agg(jsonb_build_object(
      'table', c.relname,
      'rls_enabled', c.relrowsecurity,
      'anon', jsonb_build_object(
        'select', has_table_privilege('anon', format('public.%I', c.relname), 'select'),
        'insert', has_table_privilege('anon', format('public.%I', c.relname), 'insert'),
        'update', has_table_privilege('anon', format('public.%I', c.relname), 'update'),
        'delete', has_table_privilege('anon', format('public.%I', c.relname), 'delete')
      ),
      'authenticated', jsonb_build_object(
        'select', has_table_privilege('authenticated', format('public.%I', c.relname), 'select'),
        'insert', has_table_privilege('authenticated', format('public.%I', c.relname), 'insert'),
        'update', has_table_privilege('authenticated', format('public.%I', c.relname), 'update'),
        'delete', has_table_privilege('authenticated', format('public.%I', c.relname), 'delete')
      ),
      'service_role', jsonb_build_object(
        'select', has_table_privilege('service_role', format('public.%I', c.relname), 'select'),
        'insert', has_table_privilege('service_role', format('public.%I', c.relname), 'insert'),
        'update', has_table_privilege('service_role', format('public.%I', c.relname), 'update'),
        'delete', has_table_privilege('service_role', format('public.%I', c.relname), 'delete'),
        'truncate', has_table_privilege('service_role', format('public.%I', c.relname), 'truncate')
      )
    ) order by c.relname), '[]'::jsonb)
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname in (
        'agency_leads',
        'agency_admin_profiles',
        'agency_check_runs',
        'agency_login_attempts'
      )
  ),
  'code_matrix',
  jsonb_build_array(
    jsonb_build_object(
      'path', 'persistAgencyLeadIfEnabled → agency_leads upsert',
      'client', 'service_role (createAdminServiceClient)',
      'needs_table', 'agency_leads',
      'required_privileges', jsonb_build_array('select', 'insert', 'update'),
      'grants_delete', false
    ),
    jsonb_build_object(
      'path', 'admin login / session → agency_admin_profiles',
      'client', 'authenticated (createAdminServerClient + RLS)',
      'needs_table', 'agency_admin_profiles',
      'required_privileges', jsonb_build_array('select (via RLS)'),
      'service_role_table_grant', 'not required when recovery RPC installed'
    ),
    jsonb_build_object(
      'path', 'agency_admin_recovery_eligible_by_email',
      'client', 'service_role RPC execute',
      'needs_table', 'n/a (security definer)',
      'required_privileges', jsonb_build_array('execute on function')
    ),
    jsonb_build_object(
      'path', 'login rate limit RPCs',
      'client', 'service_role RPC execute',
      'needs_table', 'agency_login_attempts via security definer only',
      'required_privileges', jsonb_build_array('execute on login_* functions')
    ),
    jsonb_build_object(
      'path', 'admin check-runs API',
      'client', 'authenticated + RLS',
      'needs_table', 'agency_check_runs',
      'required_privileges', jsonb_build_array('select (via RLS)')
    )
  ),
  'functions',
  (
    select coalesce(jsonb_agg(jsonb_build_object(
      'name', p.proname,
      'service_role_execute', has_function_privilege(
        'service_role',
        p.oid,
        'execute'
      ),
      'anon_execute', has_function_privilege('anon', p.oid, 'execute'),
      'authenticated_execute', has_function_privilege('authenticated', p.oid, 'execute')
    ) order by p.proname), '[]'::jsonb)
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and (
        p.proname like 'agency_admin_login%'
        or p.proname = 'agency_admin_recovery_eligible_by_email'
      )
  ),
  'gaps_if_false',
  jsonb_build_object(
    'service_role_agency_leads_insert',
    has_table_privilege('service_role', 'public.agency_leads', 'insert'),
    'service_role_agency_leads_update',
    has_table_privilege('service_role', 'public.agency_leads', 'update'),
    'service_role_agency_leads_select',
    has_table_privilege('service_role', 'public.agency_leads', 'select')
  )
) as phase_b1_privilege_audit;