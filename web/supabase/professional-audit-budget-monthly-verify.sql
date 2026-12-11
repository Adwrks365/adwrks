select to_regclass('public.visibility_monthly_ledger') as monthly_table;
select has_function_privilege('service_role', 'public.professional_audit_assert_monthly_cap(text,text,bigint,bigint)', 'execute') as assert_ok;
select has_function_privilege('anon', 'public.professional_audit_assert_monthly_cap(text,text,bigint,bigint)', 'execute') as anon_denied;