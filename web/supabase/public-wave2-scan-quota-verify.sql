-- Read-only verification after applying public-wave2-scan-quota.sql
-- Project ref must be zdtdypwndphsytdsckto (adwrks.co.il). Safe to re-run.

select 'tables' as section, table_name
from information_schema.tables
where table_schema = 'public' and table_name like 'public_scan_%'
order by table_name;

select 'functions' as section, p.proname as name
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname like 'public_scan_%'
order by p.proname;

select 'rls' as section, c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname like 'public_scan_%'
order by c.relname;

select 'anon_begin_scan_execute' as check,
  has_function_privilege(
    'anon',
    'public.public_scan_begin_scan(text,date,text,text,text,uuid,integer,integer,integer,integer,integer)',
    'execute'
  ) as allowed;

select 'service_role_begin_scan_execute' as check,
  has_function_privilege(
    'service_role',
    'public.public_scan_begin_scan(text,date,text,text,text,uuid,integer,integer,integer,integer,integer)',
    'execute'
  ) as allowed;

select 'visibility_tables_unchanged_count' as check,
  count(*)::int as visibility_table_count
from information_schema.tables
where table_schema = 'public' and table_name like 'visibility_%';

select 'article_rating_tables_unchanged_count' as check,
  count(*)::int as article_rating_table_count
from information_schema.tables
where table_schema = 'public' and table_name like 'article_rating%';

select 'quota_lane_column' as check, column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'public_scan_visitor_daily'
  and column_name = 'quota_lane';

-- Expected after apply: 5 public_scan tables, 5 functions, rls_enabled true,
-- anon_begin_scan false, service_role_begin_scan true,
-- visibility/article_rating counts unchanged vs pre-apply snapshot.