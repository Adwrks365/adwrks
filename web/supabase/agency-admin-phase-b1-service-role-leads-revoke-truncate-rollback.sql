-- Rollback revoke-truncate (restores TRUNCATE privilege; not recommended unless reverting hardening).

grant truncate on table public.agency_leads to service_role;