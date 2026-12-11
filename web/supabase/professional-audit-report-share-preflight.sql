-- Preflight before professional-audit-report-share-install.sql (read-only).

select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'agency_check_runs'
) as agency_check_runs_exists;

select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'professional_audit_report_share'
) as share_table_exists;

select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'professional_audit_public_share_rate'
) as share_rate_table_exists;

select exists (
  select 1 from information_schema.tables
  where table_schema = 'public' and table_name = 'professional_audit_report_delivery'
) as delivery_table_exists;