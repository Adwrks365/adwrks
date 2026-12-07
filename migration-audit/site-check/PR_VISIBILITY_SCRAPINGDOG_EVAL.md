# PR #68: Visibility tool — Scrapingdog eval, inference, free-check scope

## Summary

- **Backlinks removed from free check** — no paid API unless `BUSINESS_VISIBILITY_BACKLINKS=on`; professional CTA via existing lead form.
- **AI disclaimer** on initial scan, phrase confirm, and full visibility report (HE/EN).
- **Business inference** — express-hovalot live: `אקספרס הובלות` + 3 diverse moving phrases (live HTTP).
- **Scrapingdog** — documented from prior live probes; credit cap; no new paid calls this iteration.
- **Admin alerts** — `notifyVisibilityAdmin` + optional `VISIBILITY_ALERT_WEBHOOK`.
- **No** production SERP switch, **no** merge without approval.

## Test plan

- [x] Unit tests (infer-profile, domain-authority enable, preflight, visibility outcome)
- [x] `npm run build` in `web/`
- [x] `npx tsx scripts/run-live-business-inference-audit.mts`
- [ ] Owner: refresh DataForSEO local creds for side-by-side matrix (no 401 retries)

## Docs

- [`PR68_SUMMARY_REPORT.md`](PR68_SUMMARY_REPORT.md)
- [`SCRAPINGDOG_VS_DATAFORSEO_REPORT.md`](SCRAPINGDOG_VS_DATAFORSEO_REPORT.md)