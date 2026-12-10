-- ADWRKS agency admin (Phase B1) — adwrks.co.il project only (zdtdypwndphsytdsckto).
-- Additive only. Does NOT modify visibility_* budget tables, article_rating_*, or auth.users schema.
-- Apply only after owner approval. Rollback: drop agency_* objects in reverse dependency order.

create table if not exists public.agency_admin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'manager')),
  display_name text,
  is_active boolean not null default true,
  env_lane text not null default 'prod' check (env_lane in ('prod', 'preview')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agency_leads (
  lead_id uuid primary key default gen_random_uuid(),
  full_name text not null,
  business_name text,
  phone text not null,
  email text,
  website_url text,
  source_label text not null default 'website',
  form_id text,
  tool_id text,
  service_slug text,
  marketing_source text,
  page_path text,
  page_url text,
  locale text not null default 'he' check (locale in ('he', 'en')),
  data_lane text not null default 'prod' check (data_lane in ('prod', 'preview')),
  status text not null default 'new' check (
    status in (
      'new',
      'in_progress',
      'contacted',
      'proposal_sent',
      'won',
      'not_relevant'
    )
  ),
  notes text,
  visibility_check_id uuid,
  resend_message_id text,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists agency_leads_created_at_idx on public.agency_leads (created_at desc);
create index if not exists agency_leads_updated_at_idx on public.agency_leads (updated_at desc);
create index if not exists agency_leads_status_idx on public.agency_leads (status);
create index if not exists agency_leads_tool_id_idx on public.agency_leads (tool_id);
create index if not exists agency_leads_form_id_idx on public.agency_leads (form_id);
create index if not exists agency_leads_data_lane_idx on public.agency_leads (data_lane);
create index if not exists agency_leads_lane_status_created_idx
  on public.agency_leads (data_lane, status, created_at desc);

create table if not exists public.agency_check_runs (
  check_id uuid primary key default gen_random_uuid(),
  tool_id text not null,
  lane text not null default 'archive' check (lane in ('prod', 'qa', 'professional', 'archive')),
  data_lane text not null default 'prod' check (data_lane in ('prod', 'preview')),
  website_url text not null,
  locale text not null default 'he',
  status text not null default 'pending' check (
    status in ('pending', 'running', 'completed', 'failed', 'cancelled')
  ),
  schema_version text not null default 'b1',
  components jsonb not null default '[]'::jsonb,
  result_json jsonb,
  cost_micros bigint not null default 0 check (cost_micros >= 0),
  lead_id uuid references public.agency_leads (lead_id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists agency_check_runs_created_at_idx on public.agency_check_runs (created_at desc);
create index if not exists agency_check_runs_lead_id_idx on public.agency_check_runs (lead_id);
create index if not exists agency_check_runs_data_lane_idx on public.agency_check_runs (data_lane);

create table if not exists public.agency_login_attempts (
  bucket_key text primary key,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.agency_admin_profiles enable row level security;
alter table public.agency_leads enable row level security;
alter table public.agency_check_runs enable row level security;
alter table public.agency_login_attempts enable row level security;

create or replace function public.agency_admin_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.role
  from public.agency_admin_profiles p
  where p.user_id = auth.uid()
    and p.is_active = true
  limit 1;
$$;

/** Lane bound to admin profile at bootstrap — not mutable by authenticated users. */
create or replace function public.agency_admin_data_lane()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.env_lane
  from public.agency_admin_profiles p
  where p.user_id = auth.uid()
    and p.is_active = true
  limit 1;
$$;

revoke all on function public.agency_admin_role() from public;
grant execute on function public.agency_admin_role() to authenticated;
revoke all on function public.agency_admin_data_lane() from public;
grant execute on function public.agency_admin_data_lane() to authenticated;

create policy agency_profiles_self_read on public.agency_admin_profiles
  for select to authenticated
  using (user_id = auth.uid());

create policy agency_profiles_no_self_update on public.agency_admin_profiles
  for update to authenticated
  using (false);

create policy agency_leads_admin_all on public.agency_leads
  for all to authenticated
  using (
    public.agency_admin_role() = 'admin'
    and data_lane = public.agency_admin_data_lane()
  )
  with check (
    public.agency_admin_role() = 'admin'
    and data_lane = public.agency_admin_data_lane()
  );

create policy agency_leads_manager_read on public.agency_leads
  for select to authenticated
  using (
    public.agency_admin_role() = 'manager'
    and data_lane = public.agency_admin_data_lane()
  );

create policy agency_check_runs_admin_all on public.agency_check_runs
  for all to authenticated
  using (
    public.agency_admin_role() = 'admin'
    and data_lane = public.agency_admin_data_lane()
  )
  with check (
    public.agency_admin_role() = 'admin'
    and data_lane = public.agency_admin_data_lane()
  );

create policy agency_check_runs_manager_read on public.agency_check_runs
  for select to authenticated
  using (
    public.agency_admin_role() = 'manager'
    and data_lane = public.agency_admin_data_lane()
  );

revoke all on table public.agency_admin_profiles from anon;
revoke all on table public.agency_leads from anon;
revoke all on table public.agency_check_runs from anon;
revoke all on table public.agency_login_attempts from anon, authenticated;

grant select on table public.agency_admin_profiles to authenticated;
grant select, insert, update on table public.agency_leads to authenticated;
grant select, insert, update on table public.agency_check_runs to authenticated;

create or replace function public.agency_admin_login_check(
  p_bucket_key text,
  p_max_attempts integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.agency_login_attempts%rowtype;
begin
  select * into v_row from public.agency_login_attempts where bucket_key = p_bucket_key;
  if not found then
    return jsonb_build_object('allowed', true);
  end if;
  if v_row.locked_until is not null and v_row.locked_until > now() then
    return jsonb_build_object(
      'allowed', false,
      'retry_after_seconds', greatest(1, extract(epoch from (v_row.locked_until - now()))::int)
    );
  end if;
  if v_row.attempt_count >= p_max_attempts then
    return jsonb_build_object('allowed', false, 'retry_after_seconds', 900);
  end if;
  return jsonb_build_object('allowed', true);
end;
$$;

create or replace function public.agency_admin_login_bump(
  p_bucket_key text,
  p_max_attempts integer,
  p_lock_seconds integer
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.agency_login_attempts (bucket_key, attempt_count, updated_at)
  values (p_bucket_key, 1, now())
  on conflict (bucket_key) do update
    set attempt_count = public.agency_login_attempts.attempt_count + 1,
        updated_at = now(),
        locked_until = case
          when public.agency_login_attempts.attempt_count + 1 >= p_max_attempts
            then now() + make_interval(secs => p_lock_seconds)
          else public.agency_login_attempts.locked_until
        end
  returning attempt_count into v_count;
end;
$$;

create or replace function public.agency_admin_login_clear(p_bucket_key text) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.agency_login_attempts where bucket_key = p_bucket_key;
end;
$$;

revoke all on function public.agency_admin_login_check(text, integer) from public;
revoke all on function public.agency_admin_login_bump(text, integer, integer) from public;
revoke all on function public.agency_admin_login_clear(text) from public;
grant execute on function public.agency_admin_login_check(text, integer) to service_role;
grant execute on function public.agency_admin_login_bump(text, integer, integer) to service_role;
grant execute on function public.agency_admin_login_clear(text) to service_role;

create or replace function public.agency_admin_login_prune(p_older_than_days integer default 30)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted integer;
begin
  delete from public.agency_login_attempts
  where updated_at < now() - make_interval(days => greatest(p_older_than_days, 1));
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.agency_admin_login_prune(integer) from public;
grant execute on function public.agency_admin_login_prune(integer) to service_role;

-- Bootstrap first admin (after Dashboard invite):
-- insert into public.agency_admin_profiles (user_id, role, display_name, is_active, env_lane)
-- values ('<uuid>', 'admin', 'Owner', true, 'prod');
-- Preview-only QA admins: env_lane = 'preview' (separate profile/user per lane recommended).