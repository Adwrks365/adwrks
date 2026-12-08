-- Visibility shared quota for Scrapingdog (Adwrks project adwrks.co.il / zdtdypwndphsytdsckto).
-- Server-only via service_role RPC. Does not touch article_rating_* tables.
-- Apply only after verifying SUPABASE_URL host matches the intended project ref.

create table if not exists public.visibility_daily_ledger (
  day date not null,
  lane text not null check (lane in ('prod', 'qa')),
  credits_used integer not null default 0 check (credits_used >= 0),
  full_checks_started integer not null default 0 check (full_checks_started >= 0),
  primary key (day, lane)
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
  lane text not null check (lane in ('prod', 'qa')),
  credits integer not null check (credits > 0),
  cache_key text,
  note text not null,
  created_at timestamptz not null default now()
);

alter table public.visibility_daily_ledger enable row level security;
alter table public.visibility_user_daily enable row level security;
alter table public.visibility_result_cache enable row level security;
alter table public.visibility_uncertain_charges enable row level security;

create or replace function public.visibility_day_lane_lock(p_day date, p_lane text)
returns void
language plpgsql
as $$
begin
  perform pg_advisory_xact_lock(hashtext('visibility_ledger:' || p_day::text || ':' || p_lane));
end;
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
  if p_lane not in ('prod', 'qa') then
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
  p_estimated_credits integer,
  p_lane text,
  p_prod_cap integer,
  p_qa_cap integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cap integer;
  used integer;
begin
  if p_estimated_credits <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if p_lane = 'qa' then cap := p_qa_cap; elsif p_lane = 'prod' then cap := p_prod_cap;
  else return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if cap <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;

  perform public.visibility_day_lane_lock(p_day, p_lane);

  insert into public.visibility_daily_ledger (day, lane)
  values (p_day, p_lane)
  on conflict (day, lane) do nothing;

  select credits_used into used
  from public.visibility_daily_ledger
  where day = p_day and lane = p_lane;

  if used + p_estimated_credits > cap then
    return jsonb_build_object('ok', false, 'reason', 'credit_cap', 'credits_used', used, 'cap', cap);
  end if;

  return jsonb_build_object('ok', true, 'credits_used', used, 'cap', cap);
end;
$$;

create or replace function public.visibility_reserve_credits(
  p_day date,
  p_credits integer,
  p_cache_key text,
  p_lane text,
  p_prod_cap integer,
  p_qa_cap integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cached jsonb;
  used integer;
  cap integer;
begin
  if p_credits <= 0 or p_cache_key is null or length(p_cache_key) < 8 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if p_lane = 'qa' then cap := p_qa_cap; elsif p_lane = 'prod' then cap := p_prod_cap;
  else return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;
  if cap <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;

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
  set credits_used = credits_used + p_credits
  where day = p_day
    and lane = p_lane
    and credits_used + p_credits <= cap
  returning credits_used into used;

  if used is null then
    return jsonb_build_object('ok', false, 'reason', 'credit_cap');
  end if;

  return jsonb_build_object('ok', true, 'credits_used', used, 'charged', true);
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

create or replace function public.visibility_release_credits(
  p_day date,
  p_credits integer,
  p_lane text,
  p_reason text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_credits <= 0 then
    return;
  end if;
  if p_reason not in ('settlement_surplus', 'reservation_void_before_provider_call', 'reconciliation_no_charge') then
    raise exception 'release_not_allowed';
  end if;
  if p_lane not in ('prod', 'qa') then
    return;
  end if;

  perform public.visibility_day_lane_lock(p_day, p_lane);

  update public.visibility_daily_ledger
  set credits_used = greatest(0, credits_used - p_credits)
  where day = p_day and lane = p_lane;
end;
$$;

create or replace function public.visibility_mark_uncertain_charge(
  p_day date,
  p_lane text,
  p_credits integer,
  p_cache_key text,
  p_note text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_credits <= 0 or p_note is null or length(p_note) < 3 then
    return;
  end if;
  insert into public.visibility_uncertain_charges (day, lane, credits, cache_key, note)
  values (p_day, p_lane, p_credits, p_cache_key, p_note);
end;
$$;

revoke all on table public.visibility_daily_ledger from public, anon, authenticated;
revoke all on table public.visibility_user_daily from public, anon, authenticated;
revoke all on table public.visibility_result_cache from public, anon, authenticated;
revoke all on table public.visibility_uncertain_charges from public, anon, authenticated;

revoke all on function public.visibility_day_lane_lock(date, text) from public, anon, authenticated;
revoke all on function public.visibility_consume_visitor_check(date, text, integer, integer, text) from public, anon, authenticated;
revoke all on function public.visibility_assert_full_check_affordable(date, integer, text, integer, integer) from public, anon, authenticated;
revoke all on function public.visibility_reserve_credits(date, integer, text, text, integer, integer) from public, anon, authenticated;
revoke all on function public.visibility_store_cache(text, jsonb) from public, anon, authenticated;
revoke all on function public.visibility_release_credits(date, integer, text, text) from public, anon, authenticated;
revoke all on function public.visibility_mark_uncertain_charge(date, text, integer, text, text) from public, anon, authenticated;

grant execute on function public.visibility_consume_visitor_check(date, text, integer, integer, text) to service_role;
grant execute on function public.visibility_assert_full_check_affordable(date, integer, text, integer, integer) to service_role;
grant execute on function public.visibility_reserve_credits(date, integer, text, text, integer, integer) to service_role;
grant execute on function public.visibility_store_cache(text, jsonb) to service_role;
grant execute on function public.visibility_release_credits(date, integer, text, text) to service_role;
grant execute on function public.visibility_mark_uncertain_charge(date, text, integer, text, text) to service_role;

create or replace function public.visibility_peek_visitor_usage(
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
  user_count integer := 0;
  full_count integer := 0;
begin
  if p_user_key is null or length(p_user_key) < 8 or p_user_limit <= 0 or p_full_limit <= 0 then
    return jsonb_build_object('ok', false);
  end if;

  select check_count into user_count
  from public.visibility_user_daily
  where day = p_day and user_key = p_user_key;

  select full_checks_started into full_count
  from public.visibility_daily_ledger
  where day = p_day and lane = p_lane;

  return jsonb_build_object(
    'ok', true,
    'user_used', coalesce(user_count, 0),
    'user_limit', p_user_limit,
    'full_used', coalesce(full_count, 0),
    'full_limit', p_full_limit
  );
end;
$$;

revoke all on function public.visibility_peek_visitor_usage(date, text, integer, integer, text) from public, anon, authenticated;
grant execute on function public.visibility_peek_visitor_usage(date, text, integer, integer, text) to service_role;