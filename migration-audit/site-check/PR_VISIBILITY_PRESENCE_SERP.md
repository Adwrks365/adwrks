# PR: Visibility report — web presence UX + DataForSEO organic disclosure

## Summary

- **Organic / DataForSEO:** User-facing sampling note (location_code, depth, `from_web`, `gl` on `check_url`) without changing API payloads. Investigation doc + support ticket draft for SOV `f7a3b7ba-…` / task `12041009-3350-0139-0000-4662ba3d9a3c`.
- **Web presence:** Dedupe profile URLs (Instagram variants), hide search duplicates of site-linked profiles, split confirmed vs possible matches (collapsible), human labels (no NAME/OFFERING/WEB), friendly domain-authority omission copy.
- **Recommendations / AI:** Not-found phrases include sample context; manual verification before promote; 0/N AI answers scoped to this check only.
- **Email:** Same structure as on-screen report.

## Test plan

- [ ] `npx tsx --test src/lib/search-visibility/serp-sampling-disclosure.test.ts src/lib/business-visibility/external-presence-merge.test.ts`
- [ ] `npx tsx --test src/lib/business-visibility/**/*.test.ts src/lib/search-visibility/**/*.test.ts`
- [ ] `npm run build`
- [ ] Mock report: `/visibility-mock-report/` and `/en/visibility-mock-report/`
- [ ] Optional screenshots: `node scripts/qa-visibility-presence-report.mjs` (dev server or `QA_BASE_URL`)

## Out of scope

- Step 2 phrase UI, quotas, conversions, Backlinks API live, paid SERP re-runs.