-- Read-only post-apply audit (zdtdypwndphsytdsckto). Do not mutate.
select jsonb_build_object(
  'row_counts',
  jsonb_build_object(
    'agency_admin_profiles',
    (select count(*)::int from public.agency_admin_profiles),
    'agency_leads',
    (select count(*)::int from public.agency_leads),
    'agency_check_runs',
    (select count(*)::int from public.agency_check_runs),
    'agency_login_attempts',
    (select count(*)::int from public.agency_login_attempts)
  ),
  'agency_rls',
  coalesce(
  (
    select jsonb_agg(jsonb_build_object('table', tablename, 'rls', rowsecurity) order by tablename)
    from pg_tables
    where schemaname = 'public'
      and tablename in (
        'agency_admin_profiles',
        'agency_leads',
        'agency_check_runs',
        'agency_login_attempts'
      )
  ),
  '[]'::jsonb
  ),
  'agency_functions',
  coalesce(
  (
    select jsonb_agg(p.proname order by p.proname)
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'agency_admin_%'
  ),
  '[]'::jsonb
  ),
  'anon_table_privileges',
  jsonb_build_object(
    'agency_leads_select',
    has_table_privilege('anon', 'public.agency_leads', 'select'),
    'agency_admin_profiles_select',
    has_table_privilege('anon', 'public.agency_admin_profiles', 'select'),
    'agency_check_runs_select',
    has_table_privilege('anon', 'public.agency_check_runs', 'select'),
    'agency_login_attempts_select',
    has_table_privilege('anon', 'public.agency_login_attempts', 'select')
  ),
  'authenticated_leads_select',
  has_table_privilege('authenticated', 'public.agency_leads', 'select'),
  'agency_policies',
  coalesce(
  (
    select jsonb_agg(
      jsonb_build_object('table', tablename, 'name', policyname, 'cmd', cmd)
      order by tablename, policyname
    )
    from pg_policies
    where schemaname = 'public' and tablename like 'agency_%'
  ),
  '[]'::jsonb
  ),
  'env_lane_on_profiles',
  exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'agency_admin_profiles'
      and column_name = 'env_lane'
  ),
  'login_rpc_service_role',
  has_function_privilege(
    'service_role',
    'public.agency_admin_login_check(text, integer)',
    'execute'
  ),
  'login_rpc_anon',
  has_function_privilege('anon', 'public.agency_admin_login_check(text, integer)', 'execute'),
  'protected_table_count',
  (
    select count(*)::int
    from information_schema.tables
    where table_schema = 'public'
      and (
        table_name like 'visibility_%'
        or table_name like 'public_scan_%'
        or table_name like 'article_rating_%'
      )
  )
) as postapply_audit;