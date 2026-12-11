drop function if exists public.professional_audit_public_share_rate(text, integer, integer);
drop function if exists public.professional_audit_touch_share(text);
drop function if exists public.professional_audit_resolve_share(text, timestamptz);
drop table if exists public.professional_audit_public_share_rate;
drop table if exists public.professional_audit_report_delivery;
drop table if exists public.professional_audit_report_share;