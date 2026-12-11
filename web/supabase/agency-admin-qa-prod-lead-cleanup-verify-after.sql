-- Read-only: verify QA prod lead removed.

select count(*)::int as remaining
from public.agency_leads
where lead_id = '04ee4648-cd8c-470d-a6ba-a7f1b10948d3'::uuid
   or idempotency_key = '7ed9d76c888afd3e497e28626d09f0085f176431';