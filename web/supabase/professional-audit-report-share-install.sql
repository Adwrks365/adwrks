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

-- Durable public report rate limit (per bucket / minute window).
create table if not exists public.professional_audit_public_share_rate (
  bucket_key text not null,
  window_start timestamptz not null,
  hit_count integer not null default 0,
  primary key (bucket_key, window_start)
);

create index if not exists professional_audit_public_share_rate_window_idx
  on public.professional_audit_public_share_rate (window_start);

alter table public.professional_audit_public_share_rate enable row level security;
revoke all on table public.professional_audit_public_share_rate from anon, authenticated;
grant select, insert, update, delete on table public.professional_audit_public_share_rate to service_role;

create or replace function public.professional_audit_public_share_rate(
  p_bucket text,
  p_max integer default 30,
  p_window_sec integer default 60
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.now();
  v_window timestamptz := pg_catalog.date_trunc('minute', v_now);
  v_count integer;
begin
  if p_bucket is null or pg_catalog.length(p_bucket) < 1 then
    return pg_catalog.jsonb_build_object('allowed', false, 'retry_after_sec', 60);
  end if;
  insert into public.professional_audit_public_share_rate as r (bucket_key, window_start, hit_count)
  values (left(p_bucket, 128), v_window, 1)
  on conflict (bucket_key, window_start)
  do update set hit_count = r.hit_count + 1
  returning hit_count into v_count;
  delete from public.professional_audit_public_share_rate
  where window_start < v_window - make_interval(secs => greatest(p_window_sec * 2, 120));
  if v_count > greatest(p_max, 1) then
    return pg_catalog.jsonb_build_object('allowed', false, 'retry_after_sec', 60);
  end if;
  return pg_catalog.jsonb_build_object('allowed', true);
end;
$$;

revoke all on function public.professional_audit_public_share_rate(text, integer, integer) from public, anon, authenticated;
grant execute on function public.professional_audit_public_share_rate(text, integer, integer) to service_role;

-- Admin-visible delivery audit (share + email mock/sent); no raw tokens.
create table if not exists public.professional_audit_report_delivery (
  delivery_id uuid primary key default gen_random_uuid(),
  check_id uuid not null references public.agency_check_runs (check_id) on delete cascade,
  data_lane text not null check (data_lane in ('prod', 'preview')),
  kind text not null check (
    kind in ('share_created', 'share_revoked', 'email_preview', 'email_mock', 'email_sent')
  ),
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists professional_audit_report_delivery_check_lane_idx
  on public.professional_audit_report_delivery (check_id, data_lane, created_at desc);

alter table public.professional_audit_report_delivery enable row level security;
revoke all on table public.professional_audit_report_delivery from anon, authenticated;
grant select, insert on table public.professional_audit_report_delivery to service_role;