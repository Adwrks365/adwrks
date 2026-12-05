-- Visibility tool: global daily report count + spend cap (atomic, shared across Vercel instances).
-- Apply only on the dedicated ADWRKS Supabase project (see PR_VISIBILITY_API_BUDGET.md).
-- Do NOT apply on Insytix / NexEstate or other projects.

create table if not exists public.visibility_budget_daily (
  day_key date primary key,
  report_count integer not null default 0 check (report_count >= 0),
  spend_reserved_usd numeric(12, 6) not null default 0 check (spend_reserved_usd >= 0),
  spend_committed_usd numeric(12, 6) not null default 0 check (spend_committed_usd >= 0),
  spend_overrun_usd numeric(12, 6) not null default 0 check (spend_overrun_usd >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.visibility_budget_reservations (
  id uuid primary key,
  day_key date not null references public.visibility_budget_daily (day_key) on delete cascade,
  reserved_usd numeric(12, 6) not null check (reserved_usd >= 0),
  finalized_usd numeric(12, 6),
  overrun_usd numeric(12, 6) not null default 0 check (overrun_usd >= 0),
  finalized boolean not null default false,
  released boolean not null default false,
  created_at timestamptz not null default now(),
  constraint visibility_budget_reservations_settled_check check (not (finalized and released))
);

create index if not exists visibility_budget_reservations_day_key_idx
  on public.visibility_budget_reservations (day_key);

alter table public.visibility_budget_daily enable row level security;
alter table public.visibility_budget_reservations enable row level security;

revoke all on table public.visibility_budget_daily from public, anon, authenticated;
revoke all on table public.visibility_budget_reservations from public, anon, authenticated;
grant all on table public.visibility_budget_daily to service_role;
grant all on table public.visibility_budget_reservations to service_role;

drop policy if exists "service_role_all_visibility_budget_daily" on public.visibility_budget_daily;
create policy "service_role_all_visibility_budget_daily"
  on public.visibility_budget_daily for all to service_role
  using (true)
  with check (true);

drop policy if exists "service_role_all_visibility_budget_reservations" on public.visibility_budget_reservations;
create policy "service_role_all_visibility_budget_reservations"
  on public.visibility_budget_reservations for all to service_role
  using (true)
  with check (true);

create or replace function public.visibility_budget_acquire(
  p_day date,
  p_report_delta integer,
  p_reserve_usd numeric,
  p_max_reports integer,
  p_max_spend_usd numeric
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_row public.visibility_budget_daily%rowtype;
  v_reservation_id uuid := gen_random_uuid();
  v_total_spend numeric;
  v_delta integer;
  v_reserve numeric;
  v_max_reports integer;
  v_max_spend numeric;
begin
  if p_day is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid_args', 'detail', 'null_day');
  end if;

  v_delta := coalesce(p_report_delta, 0);
  v_reserve := coalesce(p_reserve_usd, 0);
  v_max_reports := coalesce(p_max_reports, 0);
  v_max_spend := coalesce(p_max_spend_usd, 0);

  if v_delta < 0 or v_reserve < 0 or v_max_reports < 0 or v_max_spend < 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_args');
  end if;

  if v_max_reports = 0 and v_delta > 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_args', 'detail', 'max_reports_zero');
  end if;

  insert into public.visibility_budget_daily (day_key)
  values (p_day)
  on conflict (day_key) do nothing;

  select * into v_row
  from public.visibility_budget_daily
  where day_key = p_day
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'store_unavailable');
  end if;

  v_total_spend := v_row.spend_reserved_usd + v_row.spend_committed_usd + v_reserve;

  if v_delta > 0 and (v_row.report_count + v_delta) > v_max_reports then
    return jsonb_build_object(
      'ok', false,
      'reason', 'site_daily_limit',
      'report_count', v_row.report_count,
      'max_reports', v_max_reports
    );
  end if;

  if v_total_spend > v_max_spend then
    return jsonb_build_object(
      'ok', false,
      'reason', 'budget_exhausted',
      'spend_reserved_usd', v_row.spend_reserved_usd,
      'spend_committed_usd', v_row.spend_committed_usd,
      'max_spend_usd', v_max_spend
    );
  end if;

  update public.visibility_budget_daily
  set
    report_count = report_count + v_delta,
    spend_reserved_usd = spend_reserved_usd + v_reserve,
    updated_at = now()
  where day_key = p_day;

  insert into public.visibility_budget_reservations (id, day_key, reserved_usd)
  values (v_reservation_id, p_day, v_reserve);

  select * into v_row from public.visibility_budget_daily where day_key = p_day;

  return jsonb_build_object(
    'ok', true,
    'reservation_id', v_reservation_id,
    'report_count', v_row.report_count,
    'spend_reserved_usd', v_row.spend_reserved_usd,
    'spend_committed_usd', v_row.spend_committed_usd
  );
end;
$$;

create or replace function public.visibility_budget_finalize(
  p_reservation_id uuid,
  p_committed_usd numeric
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_res public.visibility_budget_reservations%rowtype;
  v_commit numeric;
  v_overrun numeric;
begin
  if p_reservation_id is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid_args');
  end if;

  select * into v_res
  from public.visibility_budget_reservations
  where id = p_reservation_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  if v_res.finalized then
    return jsonb_build_object(
      'ok', true,
      'noop', true,
      'committed_usd', coalesce(v_res.finalized_usd, 0),
      'overrun_usd', v_res.overrun_usd
    );
  end if;

  if v_res.released then
    return jsonb_build_object('ok', true, 'noop', true, 'reason', 'already_released');
  end if;

  v_commit := greatest(coalesce(p_committed_usd, 0), 0);
  v_overrun := greatest(v_commit - v_res.reserved_usd, 0);

  update public.visibility_budget_daily
  set
    spend_reserved_usd = greatest(spend_reserved_usd - v_res.reserved_usd, 0),
    spend_committed_usd = spend_committed_usd + v_commit,
    spend_overrun_usd = spend_overrun_usd + v_overrun,
    updated_at = now()
  where day_key = v_res.day_key;

  update public.visibility_budget_reservations
  set
    finalized = true,
    finalized_usd = v_commit,
    overrun_usd = v_overrun
  where id = p_reservation_id;

  return jsonb_build_object(
    'ok', true,
    'committed_usd', v_commit,
    'overrun_usd', v_overrun,
    'over_budget', v_overrun > 0
  );
end;
$$;

create or replace function public.visibility_budget_release(p_reservation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_res public.visibility_budget_reservations%rowtype;
begin
  if p_reservation_id is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid_args');
  end if;

  select * into v_res
  from public.visibility_budget_reservations
  where id = p_reservation_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  if v_res.finalized then
    return jsonb_build_object(
      'ok', true,
      'noop', true,
      'reason', 'already_finalized',
      'committed_usd', coalesce(v_res.finalized_usd, 0)
    );
  end if;

  if v_res.released then
    return jsonb_build_object('ok', true, 'noop', true, 'reason', 'already_released');
  end if;

  update public.visibility_budget_daily
  set
    spend_reserved_usd = greatest(spend_reserved_usd - v_res.reserved_usd, 0),
    updated_at = now()
  where day_key = v_res.day_key;

  update public.visibility_budget_reservations
  set released = true
  where id = p_reservation_id;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.visibility_budget_acquire(date, integer, numeric, integer, numeric) from public;
revoke all on function public.visibility_budget_finalize(uuid, numeric) from public;
revoke all on function public.visibility_budget_release(uuid) from public;

revoke all on function public.visibility_budget_acquire(date, integer, numeric, integer, numeric) from anon, authenticated;
revoke all on function public.visibility_budget_finalize(uuid, numeric) from anon, authenticated;
revoke all on function public.visibility_budget_release(uuid) from anon, authenticated;

grant execute on function public.visibility_budget_acquire(date, integer, numeric, integer, numeric) to service_role;
grant execute on function public.visibility_budget_finalize(uuid, numeric) to service_role;
grant execute on function public.visibility_budget_release(uuid) to service_role;