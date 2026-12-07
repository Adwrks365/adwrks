# PR: Visibility — Scrapingdog evaluation + business inference fixes

## Summary

- Maps DataForSEO usage vs Scrapingdog docs; adds live comparison script (requires `SCRAPINGDOG_API_KEY` — not in repo).
- Improves business name / activity area / discovery phrases (express-hovalot class of bugs) without site-specific hardcoding.
- Adds DataForSEO balance preflight before paid visibility runs; clearer visitor message on provider outage.
- **Does not** switch production SERP provider.

## Test plan

- [x] `npx tsx --test` infer-profile, build-visibility-phrases, format-service-areas-display
- [x] `npm run build` in `web/`
- [ ] Owner: set `SCRAPINGDOG_API_KEY` in `web/.env.local`, run `npx tsx scripts/run-scrapingdog-dataforseo-comparison.mts`
- [ ] Manual: site check on express-hovalot.co.il — name, activity, 3 phrases, step 2 hints

## Docs

- `migration-audit/site-check/SCRAPINGDOG_VS_DATAFORSEO_REPORT.md`