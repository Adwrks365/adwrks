-- PR #74 — Preview QA leads (20 rows). DO NOT apply without owner approval.
-- Lane: data_lane = 'preview' only. Fictional PII. Tagged via idempotency_key prefix qa-pr74-preview-
-- Project: adwrks.co.il Supabase (zdtdypwndphsytdsckto).

-- Idempotent insert (safe to re-run after cleanup or partial apply).
insert into public.agency_leads (
  lead_id,
  full_name,
  business_name,
  phone,
  email,
  website_url,
  source_label,
  form_id,
  tool_id,
  service_slug,
  marketing_source,
  page_path,
  locale,
  data_lane,
  status,
  notes,
  idempotency_key,
  created_at,
  updated_at
)
values
  ('a1000001-0000-4000-8000-000000000001', '[QA] יונתן כהן', 'עסק דמו אלפא', '+972500000001', 'qa.lead.01@example.invalid', 'https://demo-alpha.invalid', 'website', 'contact-main', 'organic-seo', 'seo', 'google', '/contact/', 'he', 'preview', 'new', '[QA PR74] נתון בדיקה', 'qa-pr74-preview-001', now() - interval '2 days', now() - interval '2 days'),
  ('a1000001-0000-4000-8000-000000000002', '[QA] מיכל לוי', 'סטודיו בטא', '+972500000002', 'qa.lead.02@example.invalid', null, 'landing', 'lp-ads', 'google-ads', 'google-ads', 'cpc', '/lp/google-ads/', 'he', 'preview', 'in_progress', '[QA PR74]', 'qa-pr74-preview-002', now() - interval '5 days', now() - interval '1 day'),
  ('a1000001-0000-4000-8000-000000000003', '[QA] דניאל שמש', null, '+972500000003', null, 'https://gamma-demo.invalid', 'website', 'contact-wb', 'referral', 'website-building', 'partner', '/website-building/', 'he', 'preview', 'contacted', '[QA PR74]', 'qa-pr74-preview-003', now() - interval '8 days', now() - interval '3 days'),
  ('a1000001-0000-4000-8000-000000000004', '[QA] נועה בר', 'מרפאת דמו', '+972500000004', 'qa.lead.04@example.invalid', null, 'form', 'service-hub', 'meta-ads', 'social-media-management', 'meta', '/שירותי-שיווק-דיגיטלי/', 'he', 'preview', 'proposal_sent', '[QA PR74]', 'qa-pr74-preview-004', now() - interval '12 days', now() - interval '4 days'),
  ('a1000001-0000-4000-8000-000000000005', '[QA] אורי גל', 'חנות דמו', '+972500000005', 'qa.lead.05@example.invalid', 'https://shop-demo.invalid', 'website', 'footer-cta', 'organic', 'seo', 'organic', '/seo/', 'he', 'preview', 'won', '[QA PR74] סגירה מוצלחת', 'qa-pr74-preview-005', now() - interval '20 days', now() - interval '2 days'),
  ('a1000001-0000-4000-8000-000000000006', '[QA] שירה אבן', null, '+972500000006', 'qa.lead.06@example.invalid', null, 'chat', 'whatsapp-widget', 'direct', 'hosting-plans', 'whatsapp', '/hosting-plans/', 'he', 'preview', 'not_relevant', '[QA PR74]', 'qa-pr74-preview-006', now() - interval '1 day', now() - interval '1 day'),
  ('a1000001-0000-4000-8000-000000000007', '[QA] אלון הר', 'משרד דמו', '+972500000007', null, 'https://office-demo.invalid', 'landing', 'visibility-scan', 'tool-public', 'seo', 'tool', '/tools/visibility/', 'he', 'preview', 'new', '[QA PR74]', 'qa-pr74-preview-007', now() - interval '3 hours', now() - interval '3 hours'),
  ('a1000001-0000-4000-8000-000000000008', '[QA] תמר נוי', 'מסעדת דמו', '+972500000008', 'qa.lead.08@example.invalid', null, 'website', 'contact-main', 'google-maps', 'google-ads', 'maps', '/contact/', 'he', 'preview', 'in_progress', '[QA PR74]', 'qa-pr74-preview-008', now() - interval '15 days', now() - interval '5 days'),
  ('a1000001-0000-4000-8000-000000000009', '[QA] עידו רז', null, '+972500000009', 'qa.lead.09@example.invalid', 'https://ido-demo.invalid', 'form', 'newsletter', 'email', 'seo', 'newsletter', '/blog/', 'he', 'preview', 'contacted', '[QA PR74]', 'qa-pr74-preview-009', now() - interval '25 days', now() - interval '6 days'),
  ('a1000001-0000-4000-8000-000000000010', '[QA] הילה פז', 'סוכנות דמו', '+972500000010', null, null, 'referral', 'partner-form', 'referral', 'google-ads', 'agency', '/google-ads/', 'he', 'preview', 'proposal_sent', '[QA PR74]', 'qa-pr74-preview-010', now() - interval '18 days', now() - interval '7 days'),
  ('a1000001-0000-4000-8000-000000000011', '[QA] רועי דוד', 'מוסך דמו', '+972500000011', 'qa.lead.11@example.invalid', 'https://garage-demo.invalid', 'website', 'contact-wb', 'organic-seo', 'website-building', 'organic', '/website-building/', 'he', 'preview', 'won', '[QA PR74]', 'qa-pr74-preview-011', now() - interval '28 days', now() - interval '1 day'),
  ('a1000001-0000-4000-8000-000000000012', '[QA] מאיה קין', null, '+972500000012', 'qa.lead.12@example.invalid', null, 'landing', 'lp-social', 'meta-ads', 'social-media-management', 'meta', '/lp/meta/', 'he', 'preview', 'new', '[QA PR74]', 'qa-pr74-preview-012', now() - interval '6 hours', now() - interval '6 hours'),
  ('a1000001-0000-4000-8000-000000000013', '[QA] גיא שלו', 'קליניקת דמו', '+972500000013', null, 'https://clinic-demo.invalid', 'form', 'contact-main', 'google-ads', 'google-ads', 'cpc', '/contact/', 'he', 'preview', 'in_progress', '[QA PR74]', 'qa-pr74-preview-013', now() - interval '10 days', now() - interval '2 days'),
  ('a1000001-0000-4000-8000-000000000014', '[QA] לינוי טל', 'סטארטאפ דמו', '+972500000014', 'qa.lead.14@example.invalid', 'https://startup-demo.invalid', 'website', 'footer-cta', 'linkedin', 'seo', 'social', '/seo/', 'en', 'preview', 'contacted', '[QA PR74]', 'qa-pr74-preview-014', now() - interval '14 days', now() - interval '4 days'),
  ('a1000001-0000-4000-8000-000000000015', '[QA] איתמר חן', null, '+972500000015', null, null, 'chat', 'site-chat', 'direct', 'hosting-plans', 'direct', '/hosting-plans/', 'he', 'preview', 'not_relevant', '[QA PR74]', 'qa-pr74-preview-015', now() - interval '22 days', now() - interval '22 days'),
  ('a1000001-0000-4000-8000-000000000016', '[QA] קרן אור', 'בוטיק דמו', '+972500000016', 'qa.lead.16@example.invalid', 'https://boutique-demo.invalid', 'landing', 'lp-wb', 'google-ads', 'website-building', 'cpc', '/lp/website/', 'he', 'preview', 'proposal_sent', '[QA PR74]', 'qa-pr74-preview-016', now() - interval '9 days', now() - interval '3 days'),
  ('a1000001-0000-4000-8000-000000000017', '[QA] יואב נח', 'מכון דמו', '+972500000017', 'qa.lead.17@example.invalid', null, 'website', 'service-hub', 'organic', 'google-ads', 'organic', '/google-ads/', 'he', 'preview', 'won', '[QA PR74]', 'qa-pr74-preview-017', now() - interval '30 days', now() - interval '2 days'),
  ('a1000001-0000-4000-8000-000000000018', '[QA] רוני אל', null, '+972500000018', null, 'https://roni-demo.invalid', 'form', 'contact-main', 'bing', 'seo', 'bing', '/contact/', 'he', 'preview', 'new', '[QA PR74]', 'qa-pr74-preview-018', now() - interval '4 days', now() - interval '4 days'),
  ('a1000001-0000-4000-8000-000000000019', '[QA] סיון עמי', 'עו"ד דמו', '+972500000019', 'qa.lead.19@example.invalid', 'https://law-demo.invalid', 'referral', 'partner-form', 'referral', 'seo', 'partner', '/seo/', 'he', 'preview', 'in_progress', '[QA PR74]', 'qa-pr74-preview-019', now() - interval '11 days', now() - interval '1 day'),
  ('a1000001-0000-4000-8000-000000000020', '[QA] אבי מור', 'מפעל דמו', '+972500000020', 'qa.lead.20@example.invalid', 'https://factory-demo.invalid', 'website', 'contact-wb', 'trade-show', 'website-building', 'event', '/website-building/', 'he', 'preview', 'contacted', '[QA PR74]', 'qa-pr74-preview-020', now() - interval '16 days', now() - interval '5 days')
on conflict (idempotency_key) do update set
  updated_at = excluded.updated_at,
  notes = excluded.notes;

select count(*)::int as qa_preview_leads
from public.agency_leads
where data_lane = 'preview'
  and idempotency_key like 'qa-pr74-preview-%';