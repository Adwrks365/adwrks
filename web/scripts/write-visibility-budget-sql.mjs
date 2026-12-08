import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sql = `-- Visibility shared USD budget (DataForSEO + future providers). Adwrks project only.
-- Server-only via service_role RPC. Does not touch article_rating_* tables.
-- Apply only after verifying SUPABASE_URL host matches the intended project ref.

create table if not exists public.visibility_daily_ledger (
  day date not null,
  lane text not null check (lane in ('prod', 'qa', 'professional')),
  micros_used bigint not null default 0 check (micros_used >= 0),
  full_checks_started integer not null default 0 check (full_checks_started >= 0),
  provider_pending_micros bigint not null default 0 check (provider_pending_micros >= 0),
  primary key (day, lane)
);

create table if not exists public.visibility_provider_daily (
  day date not null,
  provider text not null check (length(provider) >= 2),
  micros_used bigint not null default 0 check (micros_used >= 0),
  primary key (day, provider)
);

create table if not exists public.visibility_tool_daily (
  day date not null,
  lane text not null check (lane in ('prod', 'qa', 'professional')),
  tool_id text not null check (length(tool_id) >= 2),
  micros_used bigint not null default 0 check (micros_used >= 0),
  primary key (day, lane, tool_id)
);

create table if not exists public.visibility_user_daily (
  day date not null,
  user_key text not null check (length(user_key) >= 8),
  check_count integer not null default 0 check (check_count >= 0),
  primary key (day, user_key)
);

create table if not exists public.visibility_result_cache (
  cache_key text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.visibility_uncertain_charges (
  id bigint generated always as identity primary key,
  day date not null,
  lane text not null check (lane in ('prod', 'qa', 'professional')),
  micros bigint not null check (micros > 0),
  cache_key text,
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.visibility_full_check_runs (
  run_id uuid primary key,
  day date not null,
  lane text not null check (lane in ('prod', 'qa', 'professional')),
  tool_id text not null,
  reserved_micros bigint not null check (reserved_micros > 0),
  settled_at timestamptz,
  settled_micros bigint,
  unique (day, run_id)
);

create table if not exists public.visibility_api_charges (
  id bigint generated always as identity primary key,
  day date not null,
  lane text not null,
  run_id uuid not null,
  provider text not null,
  task_id text,
  cache_key text not null,
  micros bigint not null default 0,
  uncertain boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists visibility_api_charges_task_id_uq
  on public.visibility_api_charges (task_id)
  where task_id is not null and not uncertain;

create table if not exists public.visibility_inflight_requests (
  cache_key text primary key,
  run_id uuid not null,
  expires_at timestamptz not null
);

alter table public.visibility_daily_ledger enable row level security;
alter table public.visibility_provider_daily enable row level security;
alter table public.visibility_tool_daily enable row level security;
alter table public.visibility_user_daily enable row level security;
alter table public.visibility_result_cache enable row level security;
alter table public.visibility_uncertain_charges enable row level security;
alter table public.visibility_full_check_runs enable row level security;
alter table public.visibility_api_charges enable row level security;
alter table public.visibility_inflight_requests enable row level security;

create or replace function public.visibility_day_lane_lock(p_day date, p_lane text)
returns void
language plpgsql
as $$
begin
  perform pg_advisory_xact_lock(hashtext('visibility_ledger:' || p_day::text || ':' || p_lane));
end;
$$;

create or replace function public.visibility_provider_pool_lock()
returns void
language plpgsql
as $$
begin
  perform pg_advisory_xact_lock(hashtext('visibility_provider_pool'));
end;
$$;

create or replace function public.visibility_lane_cap(p_lane text, p_prod_cap bigint, p_qa_cap bigint)
returns bigint
language sql
immutable
as $$
  select case
    when p_lane = 'qa' then p_qa_cap
    when p_lane = 'professional' then p_prod_cap
    when p_lane = 'prod' then p_prod_cap
  else p_prod_cap end;
$$;

create or replace function public.visibility_consume_visitor_check(
  p_day date,
  p_user_key text,
  p_user_limit integer,
  p_full_limit integer,
  p_lane text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  user_count integer;
  full_count integer;
begin
  if p_user_key is null or length(p_user_key) < 8 or p_user_limit <= 0 or p_full_limit <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if p_lane not in ('prod', 'qa', 'professional') then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;

  perform public.visibility_day_lane_lock(p_day, p_lane);

  insert into public.visibility_daily_ledger (day, lane)
  values (p_day, p_lane)
  on conflict (day, lane) do nothing;

  select full_checks_started into full_count
  from public.visibility_daily_ledger
  where day = p_day and lane = p_lane
  for update;

  if full_count >= p_full_limit then
    return jsonb_build_object('ok', false, 'reason', 'full_check_cap');
  end if;

  insert into public.visibility_user_daily (day, user_key, check_count)
  values (p_day, p_user_key, 0)
  on conflict (day, user_key) do nothing;

  select check_count into user_count
  from public.visibility_user_daily
  where day = p_day and user_key = p_user_key
  for update;

  if user_count >= p_user_limit then
    return jsonb_build_object('ok', false, 'reason', 'user_daily_cap');
  end if;

  update public.visibility_user_daily
  set check_count = check_count + 1
  where day = p_day and user_key = p_user_key;

  update public.visibility_daily_ledger
  set full_checks_started = full_checks_started + 1
  where day = p_day and lane = p_lane;

  return jsonb_build_object(
    'ok', true,
    'user_checks', user_count + 1,
    'full_checks', full_count + 1
  );
end;
$$;

create or replace function public.visibility_assert_full_check_affordable(
  p_day date,
  p_estimated_micros bigint,
  p_lane text,
  p_prod_cap bigint,
  p_qa_cap bigint,
  p_pending_cap bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cap bigint;
  used bigint;
  pending bigint;
begin
  if p_estimated_micros <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  cap := public.visibility_lane_cap(p_lane, p_prod_cap, p_qa_cap);
  if cap <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;

  perform public.visibility_day_lane_lock(p_day, p_lane);
  perform public.visibility_provider_pool_lock();

  insert into public.visibility_daily_ledger (day, lane)
  values (p_day, p_lane)
  on conflict (day, lane) do nothing;

  select micros_used into used
  from public.visibility_daily_ledger
  where day = p_day and lane = p_lane
  for update;

  select coalesce(sum(provider_pending_micros), 0) into pending from public.visibility_daily_ledger where day = p_day;

  if coalesce(used, 0) + p_estimated_micros > cap then
    return jsonb_build_object('ok', false, 'reason', 'budget_cap', 'micros_used', coalesce(used, 0), 'cap', cap);
  end if;
  if pending + p_estimated_micros > p_pending_cap then
    return jsonb_build_object('ok', false, 'reason', 'budget_cap', 'micros_used', used, 'cap', cap);
  end if;

  return jsonb_build_object('ok', true, 'micros_used', used, 'cap', cap);
end;
$$;

create or replace function public.visibility_reserve_full_check(
  p_day date,
  p_run_id uuid,
  p_reserve_micros bigint,
  p_lane text,
  p_prod_cap bigint,
  p_qa_cap bigint,
  p_pending_cap bigint,
  p_tool_id text,
  p_tool_cap bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cap bigint;
  used bigint;
  pending_all bigint;
  tool_used bigint;
begin
  if p_reserve_micros <= 0 or p_run_id is null or p_tool_id is null or length(p_tool_id) < 2 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if p_tool_cap <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  cap := public.visibility_lane_cap(p_lane, p_prod_cap, p_qa_cap);

  perform public.visibility_day_lane_lock(p_day, p_lane);
  perform public.visibility_provider_pool_lock();
  perform pg_advisory_xact_lock(hashtext('visibility_full_check:' || p_run_id::text));

  if exists (select 1 from public.visibility_full_check_runs where run_id = p_run_id) then
    select micros_used into used from public.visibility_daily_ledger where day = p_day and lane = p_lane;
    return jsonb_build_object('ok', true, 'micros_used', coalesce(used, 0), 'cap', cap);
  end if;

  insert into public.visibility_daily_ledger (day, lane)
  values (p_day, p_lane)
  on conflict (day, lane) do nothing;

  insert into public.visibility_tool_daily (day, lane, tool_id, micros_used)
  values (p_day, p_lane, p_tool_id, 0)
  on conflict (day, lane, tool_id) do nothing;

  select coalesce(sum(provider_pending_micros), 0) into pending_all from public.visibility_daily_ledger where day = p_day;

  update public.visibility_tool_daily
  set micros_used = micros_used + p_reserve_micros
  where day = p_day
    and lane = p_lane
    and tool_id = p_tool_id
    and micros_used + p_reserve_micros <= p_tool_cap
  returning micros_used into tool_used;

  if tool_used is null then
    return jsonb_build_object('ok', false, 'reason', 'tool_budget_cap');
  end if;

  update public.visibility_daily_ledger
  set micros_used = micros_used + p_reserve_micros,
      provider_pending_micros = provider_pending_micros + p_reserve_micros
  where day = p_day
    and lane = p_lane
    and micros_used + p_reserve_micros <= cap
  returning micros_used into used;

  if used is null then
    update public.visibility_tool_daily
    set micros_used = greatest(0, micros_used - p_reserve_micros)
    where day = p_day and lane = p_lane and tool_id = p_tool_id;
    return jsonb_build_object('ok', false, 'reason', 'budget_cap');
  end if;
  if pending_all + p_reserve_micros > p_pending_cap then
    update public.visibility_daily_ledger
    set micros_used = greatest(0, micros_used - p_reserve_micros),
        provider_pending_micros = greatest(0, provider_pending_micros - p_reserve_micros)
    where day = p_day and lane = p_lane;
    update public.visibility_tool_daily
    set micros_used = greatest(0, micros_used - p_reserve_micros)
    where day = p_day and lane = p_lane and tool_id = p_tool_id;
    return jsonb_build_object('ok', false, 'reason', 'budget_cap');
  end if;

  insert into public.visibility_full_check_runs (run_id, day, lane, tool_id, reserved_micros)
  values (p_run_id, p_day, p_lane, p_tool_id, p_reserve_micros);

  return jsonb_build_object('ok', true, 'micros_used', used, 'cap', cap);
end;
$$;

create or replace function public.visibility_reserve_micros(
  p_day date,
  p_micros bigint,
  p_cache_key text,
  p_lane text,
  p_prod_cap bigint,
  p_qa_cap bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cached jsonb;
  used bigint;
  cap bigint;
begin
  if p_micros <= 0 or p_cache_key is null or length(p_cache_key) < 8 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  cap := public.visibility_lane_cap(p_lane, p_prod_cap, p_qa_cap);

  perform pg_advisory_xact_lock(hashtext(p_cache_key));
  perform public.visibility_day_lane_lock(p_day, p_lane);

  select payload into cached
  from public.visibility_result_cache
  where cache_key = p_cache_key
    and created_at > now() - interval '6 hours';

  if cached is not null then
    return jsonb_build_object('ok', true, 'cached', cached, 'charged', false);
  end if;

  insert into public.visibility_daily_ledger (day, lane)
  values (p_day, p_lane)
  on conflict (day, lane) do nothing;

  update public.visibility_daily_ledger
  set micros_used = micros_used + p_micros
  where day = p_day
    and lane = p_lane
    and micros_used + p_micros <= cap
  returning micros_used into used;

  if used is null then
    return jsonb_build_object('ok', false, 'reason', 'budget_cap');
  end if;

  return jsonb_build_object('ok', true, 'micros_used', used, 'charged', true);
end;
$$;

create or replace function public.visibility_acquire_api_slot(
  p_cache_key text,
  p_run_id uuid,
  p_ttl_seconds integer,
  p_cache_ttl_hours integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cached jsonb;
begin
  if p_cache_key is null or length(p_cache_key) < 8 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if p_run_id is null or not exists (
    select 1 from public.visibility_full_check_runs r
    where r.run_id = p_run_id and r.settled_at is null
  ) then
    return jsonb_build_object('ok', false, 'reason', 'full_check_not_reserved');
  end if;

  perform pg_advisory_xact_lock(hashtext(p_cache_key));

  select payload into cached
  from public.visibility_result_cache
  where cache_key = p_cache_key
    and created_at > now() - make_interval(hours => greatest(1, p_cache_ttl_hours));

  if cached is not null then
    return jsonb_build_object('ok', true, 'cached', cached, 'from_cache', true);
  end if;

  delete from public.visibility_inflight_requests where expires_at <= now();

  if exists (
    select 1 from public.visibility_inflight_requests
    where cache_key = p_cache_key and expires_at > now()
  ) then
    return jsonb_build_object('ok', false, 'reason', 'in_flight');
  end if;

  insert into public.visibility_inflight_requests (cache_key, run_id, expires_at)
  values (p_cache_key, p_run_id, now() + make_interval(secs => greatest(30, p_ttl_seconds)));

  return jsonb_build_object('ok', true, 'from_cache', false);
end;
$$;

create or replace function public.visibility_release_inflight(p_cache_key text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.visibility_inflight_requests where cache_key = p_cache_key;
end;
$$;

create or replace function public.visibility_record_api_charge(
  p_day date,
  p_lane text,
  p_run_id uuid,
  p_task_id text,
  p_provider text,
  p_micros bigint,
  p_cache_key text,
  p_uncertain boolean
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_uncertain then
    insert into public.visibility_api_charges (day, lane, run_id, provider, task_id, cache_key, micros, uncertain)
    values (p_day, p_lane, p_run_id, p_provider, p_task_id, p_cache_key, coalesce(p_micros, 0), true);
    return jsonb_build_object('status', 'recorded');
  end if;
  if p_task_id is not null then
    begin
      insert into public.visibility_api_charges (day, lane, run_id, provider, task_id, cache_key, micros, uncertain)
      values (p_day, p_lane, p_run_id, p_provider, p_task_id, p_cache_key, coalesce(p_micros, 0), false);
    exception when unique_violation then
      return jsonb_build_object('status', 'duplicate');
    end;
    return jsonb_build_object('status', 'recorded');
  end if;
  return jsonb_build_object('status', 'skipped');
end;
$$;

create or replace function public.visibility_settle_full_check(
  p_day date,
  p_run_id uuid,
  p_actual_micros bigint,
  p_lane text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  reserved bigint;
  delta bigint;
  settled_before timestamptz;
  v_tool_id text;
begin
  perform pg_advisory_xact_lock(hashtext('visibility_full_check:' || p_run_id::text));
  perform public.visibility_day_lane_lock(p_day, p_lane);
  perform public.visibility_provider_pool_lock();

  select reserved_micros, settled_at, tool_id into reserved, settled_before, v_tool_id
  from public.visibility_full_check_runs
  where run_id = p_run_id and day = p_day and lane = p_lane
  for update;

  if reserved is null then
    return jsonb_build_object('status', 'missing');
  end if;
  if settled_before is not null then
    return jsonb_build_object('status', 'duplicate');
  end if;

  update public.visibility_full_check_runs
  set settled_at = now(), settled_micros = p_actual_micros
  where run_id = p_run_id;

  update public.visibility_daily_ledger
  set provider_pending_micros = greatest(0, provider_pending_micros - reserved)
  where day = p_day and lane = p_lane;

  delta := reserved - p_actual_micros;
  if delta > 0 then
    update public.visibility_daily_ledger
    set micros_used = greatest(0, micros_used - delta)
    where day = p_day and lane = p_lane;
    update public.visibility_tool_daily
    set micros_used = greatest(0, micros_used - delta)
    where day = p_day and lane = p_lane and tool_id = v_tool_id;
  elsif p_actual_micros > reserved then
    update public.visibility_daily_ledger
    set micros_used = micros_used + (p_actual_micros - reserved)
    where day = p_day and lane = p_lane;
    update public.visibility_tool_daily
    set micros_used = micros_used + (p_actual_micros - reserved)
    where day = p_day and lane = p_lane and tool_id = v_tool_id;
  end if;

  return jsonb_build_object('status', 'settled');
end;
$$;

create or replace function public.visibility_store_cache(
  p_cache_key text,
  p_payload jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.visibility_result_cache (cache_key, payload, created_at)
  values (p_cache_key, p_payload, now())
  on conflict (cache_key) do update
  set payload = excluded.payload,
      created_at = excluded.created_at;
end;
$$;

create or replace function public.visibility_release_micros(
  p_day date,
  p_micros bigint,
  p_lane text,
  p_reason text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_micros <= 0 then
    return;
  end if;
  if p_reason not in ('settlement_surplus', 'reservation_void_before_provider_call', 'reconciliation_no_charge') then
    raise exception 'release_not_allowed';
  end if;
  if p_lane not in ('prod', 'qa', 'professional') then
    return;
  end if;

  perform public.visibility_day_lane_lock(p_day, p_lane);

  update public.visibility_daily_ledger
  set micros_used = greatest(0, micros_used - p_micros)
  where day = p_day and lane = p_lane;
end;
$$;

create or replace function public.visibility_mark_uncertain_charge(
  p_day date,
  p_lane text,
  p_micros bigint,
  p_cache_key text,
  p_note text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_micros <= 0 or p_note is null or length(p_note) < 3 then
    return;
  end if;
  insert into public.visibility_uncertain_charges (day, lane, micros, cache_key, note)
  values (p_day, p_lane, p_micros, p_cache_key, p_note);
end;
$$;

create or replace function public.visibility_settle_provider_micros(
  p_day date,
  p_provider text,
  p_reserved_micros bigint,
  p_actual_micros bigint,
  p_cap bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  used bigint;
  release_micros bigint;
  extra_micros bigint;
begin
  if p_provider is null or length(p_provider) < 2 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if p_reserved_micros < 0 or p_actual_micros < 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  insert into public.visibility_provider_daily (day, provider, micros_used)
  values (p_day, p_provider, 0)
  on conflict (day, provider) do nothing;

  if p_actual_micros < p_reserved_micros then
    release_micros := p_reserved_micros - p_actual_micros;
    update public.visibility_provider_daily
    set micros_used = greatest(0, micros_used - release_micros)
    where day = p_day and provider = p_provider;
    return jsonb_build_object('ok', true, 'status', 'released_surplus', 'micros_released', release_micros);
  end if;

  if p_actual_micros > p_reserved_micros then
    extra_micros := p_actual_micros - p_reserved_micros;
    update public.visibility_provider_daily
    set micros_used = micros_used + extra_micros
    where day = p_day and provider = p_provider and micros_used + extra_micros <= p_cap
    returning micros_used into used;
    if used is null then
      return jsonb_build_object('ok', false, 'reason', 'provider_budget_cap');
    end if;
  end if;

  return jsonb_build_object('ok', true, 'status', 'settled');
end;
$$;

create or replace function public.visibility_reserve_provider_micros(
  p_day date,
  p_provider text,
  p_micros bigint,
  p_cap bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  used bigint;
begin
  if p_micros <= 0 or p_cap <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  perform pg_advisory_xact_lock(hashtext('visibility_provider:' || p_day::text || ':' || p_provider));
  insert into public.visibility_provider_daily (day, provider, micros_used)
  values (p_day, p_provider, 0)
  on conflict (day, provider) do nothing;

  update public.visibility_provider_daily
  set micros_used = micros_used + p_micros
  where day = p_day and provider = p_provider and micros_used + p_micros <= p_cap
  returning micros_used into used;

  if used is null then
    return jsonb_build_object('ok', false, 'reason', 'provider_budget_cap');
  end if;
  return jsonb_build_object('ok', true, 'micros_used', used);
end;
$$;

create or replace function public.visibility_record_provider_micros(
  p_day date,
  p_provider text,
  p_micros bigint,
  p_cap bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  used bigint;
begin
  if p_micros <= 0 or p_cap <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  insert into public.visibility_provider_daily (day, provider, micros_used)
  values (p_day, p_provider, 0)
  on conflict (day, provider) do nothing;

  update public.visibility_provider_daily
  set micros_used = micros_used + p_micros
  where day = p_day and provider = p_provider and micros_used + p_micros <= p_cap
  returning micros_used into used;

  if used is null then
    return jsonb_build_object('ok', false, 'reason', 'provider_budget_cap');
  end if;
  return jsonb_build_object('ok', true, 'micros_used', used);
end;
$$;

revoke all on table public.visibility_daily_ledger from public, anon, authenticated;
revoke all on table public.visibility_provider_daily from public, anon, authenticated;
revoke all on table public.visibility_tool_daily from public, anon, authenticated;
revoke all on table public.visibility_user_daily from public, anon, authenticated;
revoke all on table public.visibility_result_cache from public, anon, authenticated;
revoke all on table public.visibility_uncertain_charges from public, anon, authenticated;
revoke all on table public.visibility_full_check_runs from public, anon, authenticated;
revoke all on table public.visibility_api_charges from public, anon, authenticated;
revoke all on table public.visibility_inflight_requests from public, anon, authenticated;

revoke all on function public.visibility_day_lane_lock(date, text) from public, anon, authenticated;
revoke all on function public.visibility_provider_pool_lock() from public, anon, authenticated;
revoke all on function public.visibility_consume_visitor_check(date, text, integer, integer, text) from public, anon, authenticated;
revoke all on function public.visibility_assert_full_check_affordable(date, bigint, text, bigint, bigint, bigint) from public, anon, authenticated;
revoke all on function public.visibility_reserve_full_check(date, uuid, bigint, text, bigint, bigint, bigint, text, bigint) from public, anon, authenticated;
revoke all on function public.visibility_reserve_provider_micros(date, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public.visibility_settle_provider_micros(date, text, bigint, bigint, bigint) from public, anon, authenticated;
revoke all on function public.visibility_reserve_micros(date, bigint, text, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public.visibility_acquire_api_slot(text, uuid, integer, integer) from public, anon, authenticated;
revoke all on function public.visibility_release_inflight(text) from public, anon, authenticated;
revoke all on function public.visibility_record_api_charge(date, text, uuid, text, text, bigint, text, boolean) from public, anon, authenticated;
revoke all on function public.visibility_settle_full_check(date, uuid, bigint, text) from public, anon, authenticated;
revoke all on function public.visibility_store_cache(text, jsonb) from public, anon, authenticated;
revoke all on function public.visibility_release_micros(date, bigint, text, text) from public, anon, authenticated;
revoke all on function public.visibility_mark_uncertain_charge(date, text, bigint, text, text) from public, anon, authenticated;
revoke all on function public.visibility_record_provider_micros(date, text, bigint, bigint) from public, anon, authenticated;

grant execute on function public.visibility_consume_visitor_check(date, text, integer, integer, text) to service_role;
grant execute on function public.visibility_assert_full_check_affordable(date, bigint, text, bigint, bigint, bigint) to service_role;
grant execute on function public.visibility_reserve_full_check(date, uuid, bigint, text, bigint, bigint, bigint, text, bigint) to service_role;
grant execute on function public.visibility_reserve_provider_micros(date, text, bigint, bigint) to service_role;
grant execute on function public.visibility_settle_provider_micros(date, text, bigint, bigint, bigint) to service_role;
grant execute on function public.visibility_reserve_micros(date, bigint, text, text, bigint, bigint) to service_role;
grant execute on function public.visibility_acquire_api_slot(text, uuid, integer, integer) to service_role;
grant execute on function public.visibility_release_inflight(text) to service_role;
grant execute on function public.visibility_record_api_charge(date, text, uuid, text, text, bigint, text, boolean) to service_role;
grant execute on function public.visibility_settle_full_check(date, uuid, bigint, text) to service_role;
grant execute on function public.visibility_store_cache(text, jsonb) to service_role;
grant execute on function public.visibility_release_micros(date, bigint, text, text) to service_role;
grant execute on function public.visibility_mark_uncertain_charge(date, text, bigint, text, text) to service_role;
grant execute on function public.visibility_record_provider_micros(date, text, bigint, bigint) to service_role;
`;

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase", "visibility-budget.sql");
writeFileSync(out, sql, "utf8");
console.log("wrote", out, sql.length, "chars");