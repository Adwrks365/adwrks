drop function if exists public.professional_audit_budget_snapshot(date, text, text, bigint, bigint);
drop function if exists public.professional_audit_record_monthly_spend(text, text, bigint);
drop function if exists public.professional_audit_assert_monthly_cap(text, text, bigint, bigint);
drop table if exists public.visibility_monthly_ledger;