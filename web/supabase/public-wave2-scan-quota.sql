-- Wave 2 public scan tools — distributed quotas & result cache (separate from visibility_*).
-- Apply only on Adwrks Supabase after owner approval. service_role RPC only.

create table if not exists public.public_scan_visitor_daily (
  day date not null,
  visitor_key text not null check (char_length(visitor_key) >= 16),
  tool_id text not null check (tool_id in ('tracking_tags', 'lead_readiness')),
  check_count integer not null default 0 check (check_count >= 0),
  primary key (day, visitor_key, tool_id)
);

create table if not exists public.public_scan_tool_daily (
  day date not null,
  tool_id text not null check (tool_id in ('tracking_tags', 'lead_readiness')),
  check_count integer not null default 0 check (check_count >= 0),
  primary key (day, tool_id)
);

create table if not exists public.public_scan_combined_daily (
  day date not null primary key,
  check_count integer not null default 0 check (check_count >= 0)
);

create table if not exists public.public_scan_result_cache (
  cache_key text primary key,
  payload jsonb not null,
  outcome text not null check (outcome in ('ok', 'ok_partial', 'error')),
  expires_at timestamptz not null
);

create index if not exists public_scan_result_cache_expires_idx
  on public.public_scan_result_cache (expires_at);

create table if not exists public.public_scan_inflight (
  cache_key text primary key,
  scan_id uuid not null,
  expires_at timestamptz not null
);

alter table public.public_scan_visitor_daily enable row level security;
alter table public.public_scan_tool_daily enable row level security;
alter table public.public_scan_combined_daily enable row level security;
alter table public.public_scan_result_cache enable row level security;
alter table public.public_scan_inflight enable row level security;

create or replace function public.public_scan_purge_expired()
returns void
language plpgsql
as $$
begin
  delete from public.public_scan_result_cache where expires_at <= now();
  delete from public.public_scan_inflight where expires_at <= now();
end;
$$;

create or replace function public.public_scan_read_quota(
  p_day date,
  p_visitor_key text,
  p_tool_id text,
  p_visitor_limit integer,
  p_tool_limit integer,
  p_combined_limit integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_used integer;
  t_used integer;
  c_used integer;
begin
  if p_tool_id not in ('tracking_tags', 'lead_readiness') then
    return jsonb_build_object('ok', false, 'reason', 'invalid_tool');
  end if;
  perform public.public_scan_purge_expired();

  select coalesce(check_count, 0) into v_used
  from public.public_scan_visitor_daily
  where day = p_day and visitor_key = p_visitor_key and tool_id = p_tool_id;

  select coalesce(check_count, 0) into t_used
  from public.public_scan_tool_daily
  where day = p_day and tool_id = p_tool_id;

  select coalesce(check_count, 0) into c_used
  from public.public_scan_combined_daily
  where day = p_day;

  return jsonb_build_object(
    'ok', true,
    'visitor_used', coalesce(v_used, 0),
    'visitor_limit', p_visitor_limit,
    'visitor_remaining', greatest(0, p_visitor_limit - coalesce(v_used, 0)),
    'tool_used', coalesce(t_used, 0),
    'tool_limit', p_tool_limit,
    'tool_remaining', greatest(0, p_tool_limit - coalesce(t_used, 0)),
    'combined_used', coalesce(c_used, 0),
    'combined_limit', p_combined_limit,
    'combined_remaining', greatest(0, p_combined_limit - coalesce(c_used, 0))
  );
end;
$$;

create or replace function public.public_scan_begin_scan(
  p_day date,
  p_visitor_key text,
  p_tool_id text,
  p_cache_key text,
  p_scan_id uuid,
  p_visitor_limit integer,
  p_tool_limit integer,
  p_combined_limit integer,
  p_cache_ttl_seconds integer,
  p_inflight_ttl_seconds integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cached jsonb;
  v_used integer;
  t_used integer;
  c_used integer;
begin
  if p_tool_id not in ('tracking_tags', 'lead_readiness')
    or p_cache_key is null or char_length(p_cache_key) < 16
    or p_scan_id is null
    or p_visitor_limit <= 0 or p_tool_limit <= 0 or p_combined_limit <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_request');
  end if;

  perform pg_advisory_xact_lock(hashtext('public_scan:' || p_cache_key));
  perform pg_advisory_xact_lock(hashtext('public_scan_day:' || p_day::text));
  perform public.public_scan_purge_expired();

  select payload into cached
  from public.public_scan_result_cache
  where cache_key = p_cache_key and expires_at > now() and outcome in ('ok', 'ok_partial');

  if cached is not null then
    return jsonb_build_object('ok', true, 'from_cache', true, 'cached', cached, 'charged', false);
  end if;

  if exists (
    select 1 from public.public_scan_inflight
    where cache_key = p_cache_key and expires_at > now() and scan_id <> p_scan_id
  ) then
    return jsonb_build_object('ok', false, 'reason', 'in_flight');
  end if;

  select coalesce(check_count, 0) into v_used
  from public.public_scan_visitor_daily
  where day = p_day and visitor_key = p_visitor_key and tool_id = p_tool_id
  for update;

  if coalesce(v_used, 0) >= p_visitor_limit then
    return jsonb_build_object('ok', false, 'reason', 'visitor_cap');
  end if;

  select coalesce(check_count, 0) into t_used
  from public.public_scan_tool_daily
  where day = p_day and tool_id = p_tool_id
  for update;

  if coalesce(t_used, 0) >= p_tool_limit then
    return jsonb_build_object('ok', false, 'reason', 'tool_cap');
  end if;

  select coalesce(check_count, 0) into c_used
  from public.public_scan_combined_daily
  where day = p_day
  for update;

  if coalesce(c_used, 0) >= p_combined_limit then
    return jsonb_build_object('ok', false, 'reason', 'combined_cap');
  end if;

  insert into public.public_scan_visitor_daily (day, visitor_key, tool_id, check_count)
  values (p_day, p_visitor_key, p_tool_id, 1)
  on conflict (day, visitor_key, tool_id)
  do update set check_count = public.public_scan_visitor_daily.check_count + 1;

  insert into public.public_scan_tool_daily (day, tool_id, check_count)
  values (p_day, p_tool_id, 1)
  on conflict (day, tool_id)
  do update set check_count = public.public_scan_tool_daily.check_count + 1;

  insert into public.public_scan_combined_daily (day, check_count)
  values (p_day, 1)
  on conflict (day) do update set check_count = public.public_scan_combined_daily.check_count + 1;

  insert into public.public_scan_inflight (cache_key, scan_id, expires_at)
  values (
    p_cache_key,
    p_scan_id,
    now() + make_interval(secs => greatest(30, p_inflight_ttl_seconds))
  )
  on conflict (cache_key) do update
  set scan_id = excluded.scan_id, expires_at = excluded.expires_at
  where public.public_scan_inflight.scan_id = excluded.scan_id
     or public.public_scan_inflight.expires_at <= now();

  return jsonb_build_object(
    'ok', true,
    'from_cache', false,
    'charged', true,
    'visitor_remaining', greatest(0, p_visitor_limit - coalesce(v_used, 0) - 1),
    'tool_remaining', greatest(0, p_tool_limit - coalesce(t_used, 0) - 1),
    'combined_remaining', greatest(0, p_combined_limit - coalesce(c_used, 0) - 1)
  );
end;
$$;

create or replace function public.public_scan_finish_scan(
  p_cache_key text,
  p_scan_id uuid,
  p_payload jsonb,
  p_outcome text,
  p_cache_ttl_seconds integer,
  p_error_ttl_seconds integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  ttl integer;
begin
  if p_cache_key is null or p_scan_id is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid_request');
  end if;

  perform pg_advisory_xact_lock(hashtext('public_scan:' || p_cache_key));

  if not exists (
    select 1 from public.public_scan_inflight
    where cache_key = p_cache_key and scan_id = p_scan_id
  ) then
    return jsonb_build_object('ok', false, 'reason', 'inflight_mismatch');
  end if;

  if p_outcome in ('ok', 'ok_partial') and p_payload is not null then
    ttl := greatest(60, p_cache_ttl_seconds);
    insert into public.public_scan_result_cache (cache_key, payload, outcome, expires_at)
    values (p_cache_key, p_payload, p_outcome, now() + make_interval(secs => ttl))
    on conflict (cache_key) do update
    set payload = excluded.payload, outcome = excluded.outcome, expires_at = excluded.expires_at;
  elsif p_outcome = 'error' and p_error_ttl_seconds > 0 and p_payload is not null then
    insert into public.public_scan_result_cache (cache_key, payload, outcome, expires_at)
    values (
      p_cache_key,
      p_payload,
      'error',
      now() + make_interval(secs => greatest(30, p_error_ttl_seconds))
    )
    on conflict (cache_key) do update
    set payload = excluded.payload, outcome = 'error', expires_at = excluded.expires_at;
  end if;

  delete from public.public_scan_inflight where cache_key = p_cache_key and scan_id = p_scan_id;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.public_scan_abort_scan(p_cache_key text, p_scan_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.public_scan_inflight
  where cache_key = p_cache_key and scan_id = p_scan_id;
end;
$$;

revoke all on table public.public_scan_visitor_daily from public, anon, authenticated;
revoke all on table public.public_scan_tool_daily from public, anon, authenticated;
revoke all on table public.public_scan_combined_daily from public, anon, authenticated;
revoke all on table public.public_scan_result_cache from public, anon, authenticated;
revoke all on table public.public_scan_inflight from public, anon, authenticated;

revoke all on function public.public_scan_purge_expired() from public, anon, authenticated;
revoke all on function public.public_scan_read_quota(date, text, text, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.public_scan_begin_scan(date, text, text, text, uuid, integer, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.public_scan_finish_scan(text, uuid, jsonb, text, integer, integer) from public, anon, authenticated;
revoke all on function public.public_scan_abort_scan(text, uuid) from public, anon, authenticated;

grant execute on function public.public_scan_read_quota(date, text, text, integer, integer, integer) to service_role;
grant execute on function public.public_scan_begin_scan(date, text, text, text, uuid, integer, integer, integer, integer, integer) to service_role;
grant execute on function public.public_scan_finish_scan(text, uuid, jsonb, text, integer, integer) to service_role;
grant execute on function public.public_scan_abort_scan(text, uuid) to service_role;