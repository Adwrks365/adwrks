-- Phase B2.4-lite — Secure professional audit report sharing (owner-approved apply only).
-- Preview/prod isolation via data_lane; never expose raw check_id as auth.

create table if not exists public.professional_audit_report_share (
  share_id uuid primary key default gen_random_uuid(),
  check_id uuid not null references public.agency_check_runs (check_id) on delete cascade,
  data_lane text not null check (data_lane in ('prod', 'preview')),
  token_hash text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz null,
  created_by text null,
  last_accessed_at timestamptz null,
  access_count integer not null default 0,
  constraint professional_audit_report_share_token_hash_len check (pg_catalog.length(token_hash) = 64)
);

create unique index if not exists professional_audit_report_share_token_hash_idx
  on public.professional_audit_report_share (token_hash);

create index if not exists professional_audit_report_share_check_lane_idx
  on public.professional_audit_report_share (check_id, data_lane);

alter table public.professional_audit_report_share enable row level security;

-- service_role only (no anon policies)
revoke all on table public.professional_audit_report_share from anon, authenticated;
grant select, insert, update on table public.professional_audit_report_share to service_role;

create or replace function public.professional_audit_resolve_share(
  p_token_hash text,
  p_now timestamptz default pg_catalog.now()
) returns jsonb
language sql
security definer
set search_path = ''
stable
as $$
  select case
    when not exists (
      select 1 from public.professional_audit_report_share s
      where s.token_hash = p_token_hash
        and s.revoked_at is null
        and s.expires_at > coalesce(p_now, pg_catalog.now())
    ) then pg_catalog.jsonb_build_object('ok', false, 'code', 'not_found')
    else (
      select pg_catalog.jsonb_build_object(
        'ok', true,
        'check_id', s.check_id,
        'data_lane', s.data_lane,
        'expires_at', s.expires_at
      )
      from public.professional_audit_report_share s
      where s.token_hash = p_token_hash
        and s.revoked_at is null
        and s.expires_at > coalesce(p_now, pg_catalog.now())
      limit 1
    )
  end;
$$;

revoke all on function public.professional_audit_resolve_share(text, timestamptz) from public, anon, authenticated;
grant execute on function public.professional_audit_resolve_share(text, timestamptz) to service_role;

create or replace function public.professional_audit_touch_share(
  p_token_hash text
) returns void
language sql
security definer
set search_path = ''
as $$
  update public.professional_audit_report_share s
  set access_count = s.access_count + 1,
      last_accessed_at = pg_catalog.now()
  where s.token_hash = p_token_hash
    and s.revoked_at is null;
$$;

revoke all on function public.professional_audit_touch_share(text) from public, anon, authenticated;
grant execute on function public.professional_audit_touch_share(text) to service_role;