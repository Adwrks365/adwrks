-- PR #74 — Read-only verify: 20 Preview QA leads (no writes).
-- Project: zdtdypwndphsytdsckto. Run in Supabase SQL Editor after seed apply.

-- 1) Must be exactly 20 QA rows in preview lane
select count(*)::int as qa_preview_count
from public.agency_leads
where data_lane = 'preview'
  and idempotency_key like 'qa-pr74-preview-%';
-- Expected: 20

-- 2) All fixed lead_ids present
select count(*)::int as qa_id_count
from public.agency_leads
where data_lane = 'preview'
  and lead_id in (
    'a1000001-0000-4000-8000-000000000001'::uuid,
    'a1000001-0000-4000-8000-000000000002'::uuid,
    'a1000001-0000-4000-8000-000000000003'::uuid,
    'a1000001-0000-4000-8000-000000000004'::uuid,
    'a1000001-0000-4000-8000-000000000005'::uuid,
    'a1000001-0000-4000-8000-000000000006'::uuid,
    'a1000001-0000-4000-8000-000000000007'::uuid,
    'a1000001-0000-4000-8000-000000000008'::uuid,
    'a1000001-0000-4000-8000-000000000009'::uuid,
    'a1000001-0000-4000-8000-000000000010'::uuid,
    'a1000001-0000-4000-8000-000000000011'::uuid,
    'a1000001-0000-4000-8000-000000000012'::uuid,
    'a1000001-0000-4000-8000-000000000013'::uuid,
    'a1000001-0000-4000-8000-000000000014'::uuid,
    'a1000001-0000-4000-8000-000000000015'::uuid,
    'a1000001-0000-4000-8000-000000000016'::uuid,
    'a1000001-0000-4000-8000-000000000017'::uuid,
    'a1000001-0000-4000-8000-000000000018'::uuid,
    'a1000001-0000-4000-8000-000000000019'::uuid,
    'a1000001-0000-4000-8000-000000000020'::uuid
  );
-- Expected: 20

-- 3) No QA rows outside preview lane
select count(*)::int as qa_outside_preview
from public.agency_leads
where idempotency_key like 'qa-pr74-preview-%'
  and data_lane <> 'preview';
-- Expected: 0

-- 4) Status coverage
select status, count(*)::int
from public.agency_leads
where idempotency_key like 'qa-pr74-preview-%'
group by status
order by status;

-- 5) Leads in last 7 days (for dashboard presets)
select count(*)::int as qa_last_7_days
from public.agency_leads
where idempotency_key like 'qa-pr74-preview-%'
  and created_at >= now() - interval '7 days';

-- 6) Summary list (read-only)
select
  lead_id,
  full_name,
  status,
  tool_id,
  marketing_source,
  service_slug,
  created_at::date as created_date
from public.agency_leads
where idempotency_key like 'qa-pr74-preview-%'
order by created_at desc;