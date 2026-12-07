# PR #68 — Summary report (2026-12-07, delivery)

**Branch:** `feat/visibility-scrapingdog-evaluation` · **PR:** https://github.com/Adwrks365/adwrks/pull/68  
**Status:** Ready for review (not merged — awaiting owner approval).  
**No production merge/deploy in this pass.** **No paid Scrapingdog/DataForSEO API calls.**

## Sync with `main`

- Repository is **not shallow** (`git rev-parse --is-shallow-repository` → `false`).
- Merged `origin/main` into feature branch (includes PR #67 gtag squash `082a00a`).
- After merge: `origin/main` is ancestor of `HEAD`.

## Deliverables (free check)

| Area | Change |
|------|--------|
| Backlinks | `BUSINESS_VISIBILITY_BACKLINKS` off by default; no API/UI in free check; pro CTA + lead path preserved for extended check. |
| Disclaimer | HE/EN `SiteCheckAutomatedDisclaimer` on scan, step2, full report. |
| Inference / phrases | Live HTTP audit + unit tests; express-hovalot → **אקספרס הובלות** (not null). |
| Campaign safety | Preflight, quota (cookie + per-instance IP map), admin alert hook. |
| QA automation | `web/scripts/qa-pr68-site-check-smoke.mjs`, `qa-pr68-site-check-ui-screenshots.mjs`. |

## Tests (this session)

| Test | Result |
|------|--------|
| Unit tests (visibility, inference, preflight, backlinks flag, phrases) | **pass** |
| `npm run build` / `typecheck` | **pass** |
| `npx tsx scripts/qa-google-tags-queue.mts` | **QUEUE_OK** |
| `node scripts/qa-google-tags-e2e.mjs` @ `127.0.0.1:3459` (intercepted) | **E2E_OK** — `lead_submit`, `site_check_complete` unchanged |
| `node scripts/qa-pr68-site-check-smoke.mjs` (mocked APIs) | **PR68_SMOKE_OK** |
| `run-live-business-inference-audit.mts` | **live_http** — see `live-inference-audit-latest.json` |
| UI screenshots (local prod build, mocked scan) | `migration-audit/site-check/screenshots-pr68-final/` |

## QA not run on Vercel Preview

Preview URL is behind Vercel login for automation. UI QA was run on **local production build** (`next start` port 3459) with mocked `/api/site-check`.

## Conversion tracking (unchanged)

- GA4 `G-T4TE22LLC1`, Ads `AW-11221673873`, `lead_submit`, `site_check_complete`, PR #67 `google-tag-queue`.
- New funnel events validated in smoke (intercepted + `dataLayer`): `visibility_check_start`, `visibility_check_complete`, `visibility_check_failed` (no complete on 503/unusable).

## Serverless quota caveat

Daily visibility limit uses **signed cookie** plus **in-memory IP bucket per serverless instance** (`globalThis.__adwrksVisibilityIpQuota`). There is **no cross-instance shared cap** — a determined client could exceed the daily limit across many cold instances. Documented for campaign ops; not changed in this PR.

## Scrapingdog / DataForSEO

- **No provider switch.** Comparison scripts/docs remain; **no new paid API** this session (dashboard balance last noted: **75 credits**).
- DataForSEO side-by-side still blocked without valid local creds.

## Remaining / blockers

1. Owner merge approval (explicit).
2. Manual spot-check on Vercel Preview (mobile HE/EN) if desired.
3. Post-merge production smoke (step after merge only).