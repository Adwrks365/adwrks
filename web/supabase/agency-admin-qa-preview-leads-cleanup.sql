-- PR #74 — Remove Preview QA leads seeded with qa-pr74-preview-* keys only.
-- DO NOT apply without owner approval. Does not touch prod lane or real leads.

delete from public.agency_leads
where data_lane = 'preview'
  and idempotency_key like 'qa-pr74-preview-%';

select count(*)::int as remaining_qa_preview_leads
from public.agency_leads
where idempotency_key like 'qa-pr74-preview-%';