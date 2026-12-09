-- Read-only pre-apply audit for zdtdypwndphsytdsckto (single result row, JSON).
select jsonb_build_object(
  'agency_tables',
  coalesce(
  (
    select jsonb_agg(table_name order by table_name)
    from information_schema.tables
    where table_schema = 'public' and table_name like 'agency_%'
  ),
  '[]'::jsonb
  ),
  'agency_functions',
  coalesce(
  (
    select jsonb_agg(p.proname order by p.proname)
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'agency_%'
  ),
  '[]'::jsonb
  ),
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
  ),
  'agency_rls',
  coalesce(
  (
    select jsonb_agg(jsonb_build_object('table', tablename, 'rls', rowsecurity) order by tablename)
    from pg_tables
    where schemaname = 'public' and tablename like 'agency_%'
  ),
  '[]'::jsonb
  )
) as preapply_audit;