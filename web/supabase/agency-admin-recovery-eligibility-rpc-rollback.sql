-- Rollback ONLY agency_admin_recovery_eligible_by_email (no other objects).
-- Run in SQL Editor after owner approval if removal is required.

drop function if exists public.agency_admin_recovery_eligible_by_email(text, text);