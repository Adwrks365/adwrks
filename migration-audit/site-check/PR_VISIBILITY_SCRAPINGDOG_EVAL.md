# PR #68: Visibility — Scrapingdog evaluation + inference / funnel hardening

## Summary

- **Provider eval:** Side-by-side script (`run-scrapingdog-dataforseo-comparison.mts`) + public-profile SERP probe; live run blocked by missing `SCRAPINGDOG_API_KEY` and local DataForSEO **401** — see `SCRAPINGDOG_VS_DATAFORSEO_REPORT.md`.
- **Business inference:** Live HTTP audit script; fixes for service-fragment false names, domain brand leak (e.g. אקספרס), phrase filters; express-hovalot live → confirm name + clean local phrases.
- **Reliability:** DataForSEO balance preflight; server IP + cookie quota for visibility; preflight/outcome unit tests.
- **GA4:** `visibility_check_start` / `complete` / `failed` (deduped complete); **`lead_submit` + `site_check_complete` unchanged**; no Ads conversion changes.
- **No** production provider switch, **no** backlinks removal, **no** merge without owner approval.

## Test plan

- [x] `npx tsx src/lib/business-visibility/*.test.ts` (infer-profile, business-name-quality, visibility-check-outcome)
- [x] `npx tsx src/lib/search-visibility/provider-preflight.test.ts`
- [x] `npx tsx scripts/run-live-business-inference-audit.mts` → `live-inference-audit-latest.json`
- [ ] Owner: `SCRAPINGDOG_API_KEY` + valid DataForSEO creds → comparison + public-profile probe
- [ ] `npm run build` in `web/`
- [ ] Manual site check: express-hovalot confirm-name flow + step 2 phrases