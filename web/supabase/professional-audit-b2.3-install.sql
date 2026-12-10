-- Phase B2.3 — Atomic professional audit module claim + monthly budget + idempotency.
-- Apply only after owner approval on Adwrks Supabase (shared preview+prod project).

-- Requires: agency_check_runs (agency-admin-phase-b1.sql), visibility-budget.sql
-- Also apply: professional-audit-budget-monthly.sql (before or include same transaction)

create table if not exists public.professional_audit_idempotency (
  idempotency_key text not null,
  data_lane text not null check (data_lane in ('prod', 'preview')),
  check_id uuid not null references public.agency_check_runs (check_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (idempotency_key, data_lane)
);

create index if not exists professional_audit_idempotency_check_idx
  on public.professional_audit_idempotency (check_id);

alter table public.professional_audit_idempotency enable row level security;

create or replace function public.professional_audit_lookup_idempotency(
  p_idempotency_key text,
  p_data_lane text
) returns jsonb
language sql
security definer
set search_path = ''
stable
as $$
  select case
    when exists (
      select 1 from public.professional_audit_idempotency i
      where i.idempotency_key = p_idempotency_key and i.data_lane = p_data_lane
    ) then pg_catalog.jsonb_build_object(
      'ok', true,
      'duplicate', true,
      'check_id', (
        select i.check_id from public.professional_audit_idempotency i
        where i.idempotency_key = p_idempotency_key and i.data_lane = p_data_lane
        limit 1
      )
    )
    else pg_catalog.jsonb_build_object('ok', true, 'duplicate', false)
  end;
$$;

create or replace function public.professional_audit_register_run(
  p_idempotency_key text,
  p_data_lane text,
  p_check_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing uuid;
begin
  if p_idempotency_key is null or pg_catalog.length(p_idempotency_key) < 8 then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'invalid_idempotency');
  end if;
  if p_data_lane not in ('prod', 'preview') then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'invalid_lane');
  end if;
  select check_id into existing
  from public.professional_audit_idempotency
  where idempotency_key = p_idempotency_key and data_lane = p_data_lane;
  if found then
    return pg_catalog.jsonb_build_object('ok', true, 'duplicate', true, 'check_id', existing);
  end if;
  insert into public.professional_audit_idempotency (idempotency_key, data_lane, check_id)
  values (p_idempotency_key, p_data_lane, p_check_id);
  return pg_catalog.jsonb_build_object('ok', true, 'duplicate', false, 'check_id', p_check_id);
exception
  when unique_violation then
    select i.check_id into existing
    from public.professional_audit_idempotency i
    where i.idempotency_key = p_idempotency_key and i.data_lane = p_data_lane;
    return pg_catalog.jsonb_build_object('ok', true, 'duplicate', true, 'check_id', existing);
end;
$$;

create or replace function public.professional_audit_claim_module(
  p_check_id uuid,
  p_data_lane text,
  p_lease_seconds integer default 90
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_rec public.agency_check_runs%rowtype;
  state jsonb;
  prog jsonb;
  queue jsonb;
  completed jsonb;
  modules jsonb;
  running text;
  lease_until timestamptz;
  exec_id uuid;
  next_mod text;
  i int;
  elem text;
  elem_done boolean;
  mod_id text;
begin
  if p_lease_seconds < 30 or p_lease_seconds > 600 then
    p_lease_seconds := 90;
  end if;

  select * into row_rec
  from public.agency_check_runs
  where check_id = p_check_id
    and data_lane = p_data_lane
    and tool_id = 'professional_audit'
  for update;

  if not found then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  state := coalesce(row_rec.result_json, '{}'::jsonb);
  prog := coalesce(state->'progress', '{}'::jsonb);
  queue := coalesce(prog->'queue', '[]'::jsonb);
  completed := coalesce(prog->'completed', '[]'::jsonb);
  modules := coalesce(state->'modules', '[]'::jsonb);
  running := prog->>'running';
  lease_until := (prog->>'leaseUntil')::timestamptz;
  exec_id := (prog->>'executionId')::uuid;

  if state->>'orchestrationCancelled' = 'true' then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'cancelled');
  end if;

  if running is not null and lease_until is not null and lease_until > pg_catalog.now() then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'reason', 'in_progress',
      'module_id', running,
      'execution_id', exec_id
    );
  end if;

  next_mod := null;
  for i in 0 .. greatest(pg_catalog.jsonb_array_length(queue) - 1, -1) loop
    elem := queue->>i;
    if completed @> pg_catalog.jsonb_build_array(elem) then
      continue;
    end if;
    if exists (
      select 1 from pg_catalog.jsonb_array_elements(modules) m where m->>'moduleId' = elem
    ) then
      completed := completed || pg_catalog.jsonb_build_array(elem);
      continue;
    end if;
    next_mod := elem;
    exit;
  end loop;

  if next_mod is null then
    prog := prog || pg_catalog.jsonb_build_object('completed', completed, 'running', null, 'executionId', null, 'leaseUntil', null);
    state := state || pg_catalog.jsonb_build_object('progress', prog);
    update public.agency_check_runs
    set result_json = state,
        status = case when row_rec.status = 'completed' then row_rec.status else 'running' end
    where check_id = p_check_id
      and data_lane = p_data_lane
      and tool_id = 'professional_audit';
    return pg_catalog.jsonb_build_object('ok', true, 'done', true, 'state', state);
  end if;

  exec_id := pg_catalog.gen_random_uuid();
  lease_until := pg_catalog.now() + pg_catalog.make_interval(secs => p_lease_seconds);
  prog := pg_catalog.jsonb_build_object(
    'queue', queue,
    'completed', completed,
    'running', next_mod,
    'executionId', exec_id,
    'leaseUntil', to_jsonb(lease_until)
  );
  state := state
    || pg_catalog.jsonb_build_object('progress', prog)
    || pg_catalog.jsonb_build_object(
      'stateRevision',
      coalesce((state->>'stateRevision')::int, 0) + 1
    );

  update public.agency_check_runs
  set result_json = state,
      status = 'running'
  where check_id = p_check_id
    and data_lane = p_data_lane
    and tool_id = 'professional_audit';

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'done', false,
    'module_id', next_mod,
    'execution_id', exec_id,
    'state', state
  );
end;
$$;

create or replace function public.professional_audit_complete_module(
  p_check_id uuid,
  p_data_lane text,
  p_execution_id uuid,
  p_module_result jsonb
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_rec public.agency_check_runs%rowtype;
  state jsonb;
  prog jsonb;
  queue jsonb;
  completed jsonb;
  modules jsonb;
  running text;
  exec_id uuid;
  mod_id text;
  status_out text;
begin
  select * into row_rec
  from public.agency_check_runs
  where check_id = p_check_id
    and data_lane = p_data_lane
    and tool_id = 'professional_audit'
  for update;

  if not found then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  state := coalesce(row_rec.result_json, '{}'::jsonb);
  prog := coalesce(state->'progress', '{}'::jsonb);
  modules := coalesce(state->'modules', '[]'::jsonb);
  running := prog->>'running';
  exec_id := (prog->>'executionId')::uuid;
  mod_id := p_module_result->>'moduleId';

  if exec_id is distinct from p_execution_id then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'stale_execution');
  end if;

  if running is distinct from mod_id then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'module_mismatch');
  end if;

  if not exists (
    select 1 from pg_catalog.jsonb_array_elements(modules) m where m->>'moduleId' = mod_id
  ) then
    modules := modules || pg_catalog.jsonb_build_array(p_module_result);
  end if;

  if not coalesce(prog->'completed', '[]'::jsonb) @> pg_catalog.jsonb_build_array(mod_id) then
    prog := pg_catalog.jsonb_set(
      prog,
      '{completed}',
      coalesce(prog->'completed', '[]'::jsonb) || pg_catalog.jsonb_build_array(mod_id)
    );
  end if;

  prog := prog
    - 'running'
    - 'executionId'
    - 'leaseUntil';
  prog := prog || pg_catalog.jsonb_build_object('running', null, 'executionId', null, 'leaseUntil', null);

  state := state
    || pg_catalog.jsonb_build_object('progress', prog, 'modules', modules)
    || pg_catalog.jsonb_build_object(
      'stateRevision',
      coalesce((state->>'stateRevision')::int, 0) + 1
    );

  status_out := 'running';
  queue := coalesce(state->'progress'->'queue', '[]'::jsonb);
  completed := coalesce(state->'progress'->'completed', '[]'::jsonb);
  if not exists (
    select 1
    from pg_catalog.jsonb_array_elements_text(queue) elem
    where not completed @> pg_catalog.jsonb_build_array(elem)
      and not exists (
        select 1 from pg_catalog.jsonb_array_elements(modules) m where m->>'moduleId' = elem
      )
  ) then
    status_out := 'completed';
    state := state || pg_catalog.jsonb_build_object('finishedAt', pg_catalog.to_jsonb(pg_catalog.now()));
  end if;

  update public.agency_check_runs
  set result_json = state,
      status = status_out,
      completed_at = case when status_out = 'completed' then pg_catalog.now() else completed_at end
  where check_id = p_check_id
    and data_lane = p_data_lane
    and tool_id = 'professional_audit';

  return pg_catalog.jsonb_build_object('ok', true, 'status', status_out, 'state', state);
end;
$$;

create or replace function public.professional_audit_heartbeat(
  p_check_id uuid,
  p_data_lane text,
  p_execution_id uuid,
  p_extend_seconds integer default 45
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  state jsonb;
  prog jsonb;
begin
  select result_json into state
  from public.agency_check_runs
  where check_id = p_check_id and data_lane = p_data_lane and tool_id = 'professional_audit'
  for update;
  if state is null then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  prog := state->'progress';
  if (prog->>'executionId')::uuid is distinct from p_execution_id then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'stale_execution');
  end if;
  prog := prog || pg_catalog.jsonb_build_object('leaseUntil', pg_catalog.to_jsonb(pg_catalog.now() + pg_catalog.make_interval(secs => p_extend_seconds)));
  state := state || pg_catalog.jsonb_build_object('progress', prog);
  update public.agency_check_runs
  set result_json = state
  where check_id = p_check_id
    and data_lane = p_data_lane
    and tool_id = 'professional_audit';
  return pg_catalog.jsonb_build_object('ok', true);
end;
$$;

create or replace function public.professional_audit_cancel_remaining(
  p_check_id uuid,
  p_data_lane text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  state jsonb;
begin
  select result_json into state
  from public.agency_check_runs
  where check_id = p_check_id and data_lane = p_data_lane and tool_id = 'professional_audit'
  for update;
  if state is null then
    return pg_catalog.jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  state := state
    || pg_catalog.jsonb_build_object('orchestrationCancelled', true)
  ;
  update public.agency_check_runs
  set result_json = state,
      status = case when status = 'pending' then 'cancelled' else status end
  where check_id = p_check_id
    and data_lane = p_data_lane
    and tool_id = 'professional_audit';
  return pg_catalog.jsonb_build_object('ok', true, 'state', state);
end;
$$;

revoke all on table public.professional_audit_idempotency from public;
revoke all on table public.professional_audit_idempotency from anon;
revoke all on table public.professional_audit_idempotency from authenticated;

revoke all on function public.professional_audit_lookup_idempotency(text, text) from public;
revoke all on function public.professional_audit_lookup_idempotency(text, text) from anon;
revoke all on function public.professional_audit_lookup_idempotency(text, text) from authenticated;
revoke all on function public.professional_audit_register_run(text, text, uuid) from public;
revoke all on function public.professional_audit_register_run(text, text, uuid) from anon;
revoke all on function public.professional_audit_register_run(text, text, uuid) from authenticated;
revoke all on function public.professional_audit_claim_module(uuid, text, integer) from public;
revoke all on function public.professional_audit_claim_module(uuid, text, integer) from anon;
revoke all on function public.professional_audit_claim_module(uuid, text, integer) from authenticated;
revoke all on function public.professional_audit_complete_module(uuid, text, uuid, jsonb) from public;
revoke all on function public.professional_audit_complete_module(uuid, text, uuid, jsonb) from anon;
revoke all on function public.professional_audit_complete_module(uuid, text, uuid, jsonb) from authenticated;
revoke all on function public.professional_audit_heartbeat(uuid, text, uuid, integer) from public;
revoke all on function public.professional_audit_heartbeat(uuid, text, uuid, integer) from anon;
revoke all on function public.professional_audit_heartbeat(uuid, text, uuid, integer) from authenticated;
revoke all on function public.professional_audit_cancel_remaining(uuid, text) from public;
revoke all on function public.professional_audit_cancel_remaining(uuid, text) from anon;
revoke all on function public.professional_audit_cancel_remaining(uuid, text) from authenticated;

grant select, update on table public.agency_check_runs to service_role;
grant select, insert on table public.professional_audit_idempotency to service_role;

grant execute on function public.professional_audit_lookup_idempotency(text, text) to service_role;
grant execute on function public.professional_audit_register_run(text, text, uuid) to service_role;
grant execute on function public.professional_audit_claim_module(uuid, text, integer) to service_role;
grant execute on function public.professional_audit_complete_module(uuid, text, uuid, jsonb) to service_role;
grant execute on function public.professional_audit_heartbeat(uuid, text, uuid, integer) to service_role;
grant execute on function public.professional_audit_cancel_remaining(uuid, text) to service_role;