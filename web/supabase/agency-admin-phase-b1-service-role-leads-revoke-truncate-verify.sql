-- Read-only after revoke-truncate SQL.

select jsonb_build_object(
  'service_role_agency_leads',
  jsonb_build_object(
    'select', has_table_privilege('service_role', 'public.agency_leads', 'select'),
    'insert', has_table_privilege('service_role', 'public.agency_leads', 'insert'),
    'update', has_table_privilege('service_role', 'public.agency_leads', 'update'),
    'delete', has_table_privilege('service_role', 'public.agency_leads', 'delete'),
    'truncate', has_table_privilege('service_role', 'public.agency_leads', 'truncate')
  )
) as truncate_verify;