-- ADWRKS agency admin (Phase B1) — adwrks.co.il project only (zdtdypwndphsytdsckto).
-- Additive only. Does NOT modify visibility_* budget tables, article_rating_*, or auth.users schema.
-- Apply only after owner approval. Do not run against non-Adwrks projects.

create table if not exists public.agency_admin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'manager')),
  display_name text,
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
  tool_id text,
  page_path text,
  page_url text,
  locale text not null default 'he' check (locale in ('he', 'en')),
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
create index if not exists agency_leads_status_idx on public.agency_leads (status);
create index if not exists agency_leads_tool_id_idx on public.agency_leads (tool_id);

create table if not exists public.agency_check_runs (
  check_id uuid primary key default gen_random_uuid(),
  tool_id text not null,
  lane text not null default 'archive' check (lane in ('prod', 'qa', 'professional', 'archive')),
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

alter table public.agency_admin_profiles enable row level security;
alter table public.agency_leads enable row level security;
alter table public.agency_check_runs enable row level security;

create or replace function public.agency_admin_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.agency_admin_profiles where user_id = auth.uid() limit 1;
$$;

revoke all on function public.agency_admin_role() from public;
grant execute on function public.agency_admin_role() to authenticated;

create policy agency_profiles_self_read on public.agency_admin_profiles
  for select to authenticated
  using (user_id = auth.uid());

create policy agency_leads_admin_all on public.agency_leads
  for all to authenticated
  using (public.agency_admin_role() = 'admin')
  with check (public.agency_admin_role() = 'admin');

create policy agency_leads_manager_read on public.agency_leads
  for select to authenticated
  using (public.agency_admin_role() = 'manager');

create policy agency_check_runs_admin_all on public.agency_check_runs
  for all to authenticated
  using (public.agency_admin_role() = 'admin')
  with check (public.agency_admin_role() = 'admin');

create policy agency_check_runs_manager_read on public.agency_check_runs
  for select to authenticated
  using (public.agency_admin_role() = 'manager');

revoke all on table public.agency_admin_profiles from anon;
revoke all on table public.agency_leads from anon;
revoke all on table public.agency_check_runs from anon;

grant select on table public.agency_admin_profiles to authenticated;
grant select, insert, update on table public.agency_leads to authenticated;
grant select, insert, update on table public.agency_check_runs to authenticated;

-- First admin: invite user via Supabase Dashboard, then (service_role) insert:
-- insert into public.agency_admin_profiles (user_id, role, display_name) values ('<uuid>', 'admin', 'Owner');