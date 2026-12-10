-- Rollback agency-admin-phase-b1-service-role-leads-grant.sql (restores pre-hotfix table privileges).
-- Does NOT change RLS or other roles.

revoke select, insert, update on table public.agency_leads from service_role;