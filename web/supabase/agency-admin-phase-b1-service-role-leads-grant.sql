-- Phase B1 production hotfix — server-side lead persistence only.
-- Project: adwrks.co.il (zdtdypwndphsytdsckto). Apply manually after owner approval.
-- Does NOT change RLS, policies, or grants for anon / authenticated / PUBLIC.
-- Rollback: agency-admin-phase-b1-service-role-leads-grant-rollback.sql

grant select, insert, update on table public.agency_leads to service_role;