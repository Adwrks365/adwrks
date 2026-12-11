-- Optional hardening: remove TRUNCATE on agency_leads from service_role (no app code uses TRUNCATE).
-- Apply only with owner approval. Project: zdtdypwndphsytdsckto.

revoke truncate on table public.agency_leads from service_role;