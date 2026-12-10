-- Read-only: verify QA prod lead before manual delete (zdtdypwndphsytdsckto).
-- Expected: exactly one row matching QA lead_id + idempotency + labels.

select lead_id, full_name, phone, email, status, data_lane, source_label, form_id,
       idempotency_key, created_at
from public.agency_leads
where lead_id = '04ee4648-cd8c-470d-a6ba-a7f1b10948d3'::uuid
  and data_lane = 'prod';

select count(*)::int as match_count
from public.agency_leads
where lead_id = '04ee4648-cd8c-470d-a6ba-a7f1b10948d3'::uuid
  and data_lane = 'prod'
  and full_name like '[QA]%מערכת ניהול ADWRKS%'
  and idempotency_key = '7ed9d76c888afd3e497e28626d09f0085f176431';