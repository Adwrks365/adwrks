-- Owner-approved QA lead cleanup ONLY (single row).
-- Run only after agency-admin-qa-prod-lead-cleanup-verify-before.sql returns match_count = 1.

delete from public.agency_leads
where lead_id = '04ee4648-cd8c-470d-a6ba-a7f1b10948d3'::uuid
  and data_lane = 'prod'
  and full_name like '[QA]%מערכת ניהול ADWRKS%'
  and idempotency_key = '7ed9d76c888afd3e497e28626d09f0085f176431';