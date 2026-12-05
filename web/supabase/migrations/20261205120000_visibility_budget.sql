-- Visibility tool: global daily report count + spend cap (atomic, shared across Vercel instances).
-- Apply via Supabase SQL editor or CLI before enabling live visibility providers in Production.

create table if not exists public.visibility_budget_daily (
  day_key date primary key,
  report_count integer not null default 0 check (report_count >= 0),
  spend_reserved_usd numeric(12, 6) not null default 0 check (spend_reserved_usd >= 0),
  spend_committed_usd numeric(12, 6) not null default 0 check (spend_committed_usd >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.visibility_budget_reservations (
  id uuid primary key,
  day_key date not null references public.visibility_budget_daily (day_key) on delete cascade,
  reserved_usd numeric(12, 6) not null check (reserved_usd >= 0),
  finalized_usd numeric(12, 6) not null default 0 check (finalized_usd >= 0),
  released boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists visibility_budget_reservations_day_key_idx
  on public.visibility_budget_reservations (day_key);

alter table public.visibility_budget_daily enable row level security;
alter table public.visibility_budget_reservations enable row level security;

-- Service role only (server uses secret key).
create policy "service_role_all_visibility_budget_daily"
  on public.visibility_budget_daily for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "service_role_all_visibility_budget_reservations"
  on public.visibility_budget_reservations for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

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
set search_path = public
as $$
declare
  v_row public.visibility_budget_daily%rowtype;
  v_reservation_id uuid := gen_random_uuid();
  v_total_spend numeric;
begin
  if p_report_delta < 0 or p_reserve_usd < 0 or p_max_reports < 0 or p_max_spend_usd < 0 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_args');
  end if;

  insert into public.visibility_budget_daily (day_key)
  values (p_day)
  on conflict (day_key) do nothing;

  select * into v_row
  from public.visibility_budget_daily
  where day_key = p_day
  for update;

  v_total_spend := v_row.spend_reserved_usd + v_row.spend_committed_usd + coalesce(p_reserve_usd, 0);

  if p_report_delta > 0 and (v_row.report_count + p_report_delta) > p_max_reports then
    return jsonb_build_object(
      'ok', false,
      'reason', 'site_daily_limit',
      'report_count', v_row.report_count,
      'max_reports', p_max_reports
    );
  end if;

  if v_total_spend > p_max_spend_usd then
    return jsonb_build_object(
      'ok', false,
      'reason', 'budget_exhausted',
      'spend_reserved_usd', v_row.spend_reserved_usd,
      'spend_committed_usd', v_row.spend_committed_usd,
      'max_spend_usd', p_max_spend_usd
    );
  end if;

  update public.visibility_budget_daily
  set
    report_count = report_count + coalesce(p_report_delta, 0),
    spend_reserved_usd = spend_reserved_usd + coalesce(p_reserve_usd, 0),
    updated_at = now()
  where day_key = p_day;

  insert into public.visibility_budget_reservations (id, day_key, reserved_usd)
  values (v_reservation_id, p_day, coalesce(p_reserve_usd, 0));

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
set search_path = public
as $$
declare
  v_res public.visibility_budget_reservations%rowtype;
  v_commit numeric;
begin
  select * into v_res
  from public.visibility_budget_reservations
  where id = p_reservation_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_res.released then
    return jsonb_build_object('ok', false, 'reason', 'already_released');
  end if;
  if v_res.finalized_usd > 0 then
    return jsonb_build_object('ok', false, 'reason', 'already_finalized');
  end if;

  v_commit := least(greatest(coalesce(p_committed_usd, 0), 0), v_res.reserved_usd);

  update public.visibility_budget_daily
  set
    spend_reserved_usd = greatest(spend_reserved_usd - v_res.reserved_usd, 0),
    spend_committed_usd = spend_committed_usd + v_commit,
    updated_at = now()
  where day_key = v_res.day_key;

  update public.visibility_budget_reservations
  set finalized_usd = v_commit
  where id = p_reservation_id;

  return jsonb_build_object('ok', true, 'committed_usd', v_commit);
end;
$$;

create or replace function public.visibility_budget_release(p_reservation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_res public.visibility_budget_reservations%rowtype;
begin
  select * into v_res
  from public.visibility_budget_reservations
  where id = p_reservation_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_res.released or v_res.finalized_usd > 0 then
    return jsonb_build_object('ok', true, 'noop', true);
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

grant execute on function public.visibility_budget_acquire(date, integer, numeric, integer, numeric) to service_role;
grant execute on function public.visibility_budget_finalize(uuid, numeric) to service_role;
grant execute on function public.visibility_budget_release(uuid) to service_role;