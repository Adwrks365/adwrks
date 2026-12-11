drop function if exists public.professional_audit_cancel_remaining(uuid, text);
drop function if exists public.professional_audit_heartbeat(uuid, text, uuid, integer);
drop function if exists public.professional_audit_complete_module(uuid, text, uuid, jsonb);
drop function if exists public.professional_audit_claim_module(uuid, text, integer);
drop function if exists public.professional_audit_register_run(text, text, uuid);
drop table if exists public.professional_audit_idempotency;
-- visibility_monthly_ledger: see professional-audit-budget-monthly-rollback.sql