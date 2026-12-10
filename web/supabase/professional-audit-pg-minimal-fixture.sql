-- Minimal fixture for isolated PostgreSQL integration (not for production).
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key);

create table if not exists public.agency_check_runs (
  check_id uuid primary key,
  tool_id text not null,
  lane text not null default 'professional',
  data_lane text not null check (data_lane in ('prod', 'preview')),
  website_url text not null,
  locale text not null default 'he',
  status text not null default 'pending',
  schema_version text not null default 'b2.3',
  components jsonb not null default '[]'::jsonb,
  result_json jsonb,
  cost_micros bigint not null default 0,
  lead_id uuid,
  created_by uuid,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);