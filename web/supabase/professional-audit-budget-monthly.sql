-- Phase B2.2 — Professional audit monthly cap (lane=professional only).
-- Apply only on Adwrks Supabase after owner approval. Does NOT alter public prod/qa $1 caps.

create table if not exists public.visibility_monthly_ledger (
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  lane text not null check (lane in ('professional')),
  micros_used bigint not null default 0 check (micros_used >= 0),
  primary key (month, lane)
);

alter table public.visibility_monthly_ledger enable row level security;

create or replace function public.professional_audit_assert_monthly_cap(
  p_month text,
  p_lane text,
  p_add_micros bigint,
  p_monthly_cap_micros bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  used bigint;
begin
  if p_lane <> 'professional' or p_monthly_cap_micros <= 0 then
    return jsonb_build_object('ok', true);
  end if;
  insert into public.visibility_monthly_ledger (month, lane, micros_used)
  values (p_month, p_lane, 0)
  on conflict (month, lane) do nothing;
  select micros_used into used from public.visibility_monthly_ledger where month = p_month and lane = p_lane for update;
  if coalesce(used, 0) + p_add_micros > p_monthly_cap_micros then
    return jsonb_build_object('ok', false, 'reason', 'monthly_cap', 'micros_used', used, 'cap', p_monthly_cap_micros);
  end if;
  return jsonb_build_object('ok', true, 'micros_used', used, 'cap', p_monthly_cap_micros);
end;
$$;

create or replace function public.professional_audit_record_monthly_spend(
  p_month text,
  p_lane text,
  p_micros bigint
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_micros <= 0 or p_lane <> 'professional' then
    return;
  end if;
  insert into public.visibility_monthly_ledger (month, lane, micros_used)
  values (p_month, p_lane, p_micros)
  on conflict (month, lane) do update set micros_used = visibility_monthly_ledger.micros_used + excluded.micros_used;
end;
$$;

create or replace function public.professional_audit_budget_snapshot(
  p_day date,
  p_month text,
  p_lane text,
  p_daily_cap_micros bigint,
  p_monthly_cap_micros bigint
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  day_used bigint;
  month_used bigint;
begin
  select coalesce(micros_used, 0) into day_used from public.visibility_daily_ledger where day = p_day and lane = p_lane;
  select coalesce(micros_used, 0) into month_used from public.visibility_monthly_ledger where month = p_month and lane = p_lane;
  return jsonb_build_object(
    'ok', true,
    'daily_remaining_micros', greatest(0, p_daily_cap_micros - coalesce(day_used, 0)),
    'monthly_remaining_micros', greatest(0, p_monthly_cap_micros - coalesce(month_used, 0))
  );
end;
$$;

revoke all on function public.professional_audit_assert_monthly_cap(text, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public.professional_audit_record_monthly_spend(text, text, bigint) from public, anon, authenticated;
revoke all on function public.professional_audit_budget_snapshot(date, text, text, bigint, bigint) from public, anon, authenticated;

grant execute on function public.professional_audit_assert_monthly_cap(text, text, bigint, bigint) to service_role;
grant execute on function public.professional_audit_record_monthly_spend(text, text, bigint) to service_role;
grant execute on function public.professional_audit_budget_snapshot(date, text, text, bigint, bigint) to service_role;