# PR — Business visibility upgrade (site check)

## Summary

- Phrase + profile confirmation step before any paid/live visibility run (`בדקו את הביטויים האלה`).
- Three typed phrase suggestions (core / commercial / specific) from scan + business model, with filtering for article titles, years, duplicates.
- Organic position uses DataForSEO `rank_group` (regression test: organic 7 with inflated `rank_absolute`).
- Results UI: business headline, 3 summary cards (Google organic, Google AI overview, OpenAI), per-phrase detail, up to 2 recommendations, profiles with evidence, technical details stay above lead form.
- Partial provider failures keep successful sections; double-submit guard on visibility POST.
- Lead form copy + `lead_submit` unchanged (fires once on successful submit).

## Infra note (follow-up)

Per-provider **retry without re-consuming quota** is not fully idempotent server-side: each full POST still calls `consumeVisibilityReport()` when live providers are on. Client double-click is blocked; a future `checkId` + `retryScope` field would allow retrying only failed slices.

## Local verification (agent, mock only)

| Area | Verified locally |
|------|------------------|
| Typecheck `web/` | Yes |
| `parse-serp-items` rank_group regression | Test file added |
| `build-visibility-phrases` local mover fixture | Test file added |
| Phrase confirm UX | Manual / Playwright script |
| Live DataForSEO / OpenAI | **No** |
| Prod deploy / merge | **No** |
| Real lead / campaign | **No** |

## Your live QA

- Preview/prod with real keys: organic rank vs rank-tracking export (same phrase + geo + device).
- AI overview citation vs screenshot for that query.
- OpenAI answers vs manual pilot sheet.
- Mobile/desktop HE + EN, partial failure when one provider down.
- Lead delivery + single `lead_submit` in GTM.

## Screenshots (local)

- Full mobile: `migration-audit/site-check/BV_UPGRADE_mobile_full_he.png` (after `scripts/qa-visibility-upgrade-local.mjs` with mock dev).
- Partial mobile: restart dev with `SEARCH_VISIBILITY_DEMO_SCENARIO=partial`, re-run script → expect `partialNote: true`.