## Summary

- **DataForSEO / organic:** User-facing sampling note in report + email (location_code, depth, device, time, from_web, gl on check_url) without changing API tasks. Investigation + support draft in `migration-audit/site-check/DATAFORSEO_SOV_ORGANIC_INVESTIGATION.md` (SOV report f7a3b7ba, task 12041009-3350-0139-0000-4662ba3d9a3c).
- **Web presence:** Instagram URL dedupe, hide unverified search duplicates of site-linked profiles, confirmed vs possible matches (collapsible), human status labels, separate counts. Friendly copy when domain authority is omitted.
- **Recommendations / AI:** Not-found phrases include sample context; manual verification before promoting; 0/N OpenAI answers scoped to this check only.
- **QA:** Mock report enriched; PNGs under `migration-audit/site-check/qa-visibility-presence/`; script `web/scripts/qa-visibility-presence-report.mjs`.

## Test plan

- [x] Unit tests (serp-sampling, external-presence-merge, discover-profiles, report-email, report-summary)
- [x] `npm run build`
- [ ] Vercel Preview
- [ ] Live acceptance (owner)

## Out of scope

Step 2 UI, quotas, conversions, Backlinks API live, paid SERP re-runs.