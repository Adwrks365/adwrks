-- Shared visibility credit cap for Scrapingdog.
-- Uses the existing Supabase project (same SUPABASE_URL as article ratings).
-- Apply with the service role before SEARCH_VISIBILITY_PROVIDER=scrapingdog.
-- No anon or authenticated access.

create table if not exists public.visibility_credit_ledger (
  day date primary key,
  credits_used integer not null default 0 check (credits_used >= 0)
);

create table if not exists public.visibility_result_cache (
  cache_key text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.visibility_credit_ledger enable row level security;
alter table public.visibility_result_cache enable row level security;

create or replace function public.visibility_reserve_credits(
  p_day date,
  p_credits integer,
  p_daily_cap integer,
  p_cache_key text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cached jsonb;
  used integer;
begin
  if p_credits <= 0 or p_daily_cap <= 0 or p_cache_key is null or length(p_cache_key) < 8 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_budget');
  end if;

  perform pg_advisory_xact_lock(hashtext(p_cache_key));

  select payload into cached
  from public.visibility_result_cache
  where cache_key = p_cache_key
    and created_at > now() - interval '6 hours';

  if cached is not null then
    return jsonb_build_object('ok', true, 'cached', cached);
  end if;

  insert into public.visibility_credit_ledger (day)
  values (p_day)
  on conflict (day) do nothing;

  update public.visibility_credit_ledger
  set credits_used = credits_used + p_credits
  where day = p_day
    and credits_used + p_credits <= p_daily_cap
  returning credits_used into used;

  if used is null then
    return jsonb_build_object('ok', false, 'reason', 'credit_cap');
  end if;

  return jsonb_build_object('ok', true, 'credits_used', used);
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
  p_credits integer
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_credits <= 0 then
    return;
  end if;

  update public.visibility_credit_ledger
  set credits_used = greatest(0, credits_used - p_credits)
  where day = p_day;
end;
$$;

revoke all on table public.visibility_credit_ledger from public, anon, authenticated;
revoke all on table public.visibility_result_cache from public, anon, authenticated;
revoke all on function public.visibility_reserve_credits(date, integer, integer, text) from public, anon, authenticated;
revoke all on function public.visibility_store_cache(text, jsonb) from public, anon, authenticated;
revoke all on function public.visibility_release_credits(date, integer) from public, anon, authenticated;
grant execute on function public.visibility_reserve_credits(date, integer, integer, text) to service_role;
grant execute on function public.visibility_store_cache(text, jsonb) to service_role;
grant execute on function public.visibility_release_credits(date, integer) to service_role;
