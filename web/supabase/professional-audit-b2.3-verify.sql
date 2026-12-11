select to_regclass('public.professional_audit_idempotency') as idempotency_table;
select has_function_privilege('service_role', 'public.professional_audit_claim_module(uuid,text,integer)', 'execute') as claim_ok;
select has_function_privilege('anon', 'public.professional_audit_claim_module(uuid,text,integer)', 'execute') as anon_denied;
select has_table_privilege('service_role', 'public.agency_check_runs', 'update') as service_update_runs;