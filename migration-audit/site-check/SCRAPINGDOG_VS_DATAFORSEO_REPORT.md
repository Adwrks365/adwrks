# Scrapingdog vs DataForSEO — visibility tool evaluation (2026-12-07)

**Branch:** `feat/visibility-scrapingdog-evaluation` · **Draft PR #68**  
**Status:** Evaluation only — **no production merge/deploy** and **no Google Ads conversion changes** until owner approval.

## Executive summary (final recommendation)

| Question | Answer |
|----------|--------|
| **Full DataForSEO replacement with Scrapingdog?** | **No — not recommended today.** Live side-by-side SERP matrix did not run to completion (missing `SCRAPINGDOG_API_KEY`; local DataForSEO credentials returned HTTP **401**). Even if organic SERP parity were proven, **backlinks summary**, **public-profile SERP** (2 organic queries/check), **IL `location_code` parity**, and a unified `VisibilityRow` parser remain gaps. |
| **Scrapingdog role** | Candidate for **organic + AI Overview SERP only** on **Preview** after successful live matrix + profile-probe under budget cap. |
| **Backlinks** | **Keep** (customer UI + optional recommendation when referring domains &lt; 20). Do **not** remove; may later mark optional/disclosed if SERP moves off DataForSEO. |
| **Business inference** | Live HTTP audits added (`run-live-business-inference-audit.mts`); express-hovalot live HTML still needs user confirm on name (null + `verifyBusinessName`); fixtures regressions pass. |

## Test kinds (report sections)

| `testKind` | Meaning |
|------------|---------|
| `live_provider_api` | `run-scrapingdog-dataforseo-comparison.mts` — paid SERP matrix (budget `VISIBILITY_PROBE_MAX_USD`, default 0.35). |
| `live_http` | `run-live-business-inference-audit.mts` — real site crawl, no SERP provider. |
| `fixture` | `visibility-regression-html.ts` / unit tests — deterministic HTML. |
| `not_run` | Credential missing, blocked site, or budget skip — **not** counted as proof. |

Artifacts (local, redacted):

- `migration-audit/site-check/scrapingdog-diag/comparison-latest.json`
- `migration-audit/site-check/live-inference-audit-latest.json`

## Live API comparison (`live_provider_api`)

**Pull Vercel Development env (gitignored, no keys in repo):**

```bash
cd web
npx vercel env pull .env.vercel.development --environment=development --yes
# DATAFORSEO (side-by-side): web/.env.dataforseo with valid dashboard credentials
# Credit saver — Hebrew IL only, max 2 Scrapingdog requests (~20 credits):
set VISIBILITY_PROBE_CASE_IDS=he-local-jerusalem,he-organic-visibility
set VISIBILITY_SCRAPINGDOG_MAX_REQUESTS=2
set SCRAPINGDOG_SEARCH_MODE=advance
npx tsx scripts/run-scrapingdog-dataforseo-comparison.mts
```

**Important Scrapingdog quirk:** `advance_search` and `mob_search` **cannot be combined** (HTTP 400). Use `SCRAPINGDOG_SEARCH_MODE=advance` (default) or `mobile` — not both.

**Latest run (2026-12-07, after Vercel Development pull):**

| Case | DataForSEO (local `.env.dataforseo`) | Scrapingdog (`advance_search`, IL/he/iw + city) |
|------|--------------------------------------|-----------------------------------------------|
| `he-local-jerusalem` — הובלות בירושלים | HTTP **401** (credentials not accepted locally); `$0` spend | HTTP **200** — #1 `midrag.co.il`; ranks 2–5 mostly `google.com/goto` (needs `google_goto` resolve like DFS poisoned URLs); **local pack:** yes; **AI:** `missing` |
| `he-organic-visibility` — עיסוי ראש יפני רמת גן | HTTP **401** | HTTP **200** — top results `easy.co.il` lists + Google redirect URLs; **AI:** `async_link` (second credit if we fetch `/google/ai_overview` — skipped to save credits) |

**Credits (estimate this session):** ~3 diag + 2 failed (invalid param combo) + 2 successful matrix ≈ **40–50 credits** — confirm in Scrapingdog dashboard (100 free tier).

**DataForSEO blocker:** Vercel Production stores `DATAFORSEO_*` but CLI cannot pull secret values (`[SENSITIVE]` placeholders). Update local `web/.env.dataforseo` from dashboard, then re-run same command for a true side-by-side.

**Action for owner:** Fix local DataForSEO login; optional one-case re-run only after creds work. Do **not** run public-profile probe until matrix parity is reviewed (4+ extra credits).

## Public profiles via Scrapingdog Google SERP (evaluation)

**Today:** `search-public-profiles.ts` uses DataForSEO organic advanced (`{businessName} {country}`, `{domain}`).

**Experiment:** `web/scripts/run-scrapingdog-public-profile-probe.mts` — same query shapes on Scrapingdog `advance_search`, score candidates by title/snippet/domain vs business name + site domain (Facebook, Instagram, LinkedIn, etc.).

**Status:** Script fixed (`advance_search` only); **not run** in this session to preserve credits after matrix probe. Replacement is **feasible in principle** but needs live precision/recall on IL Hebrew brands and cost per check (2+ SERP calls) before switching.

## Backlinks — product impact

| Usage | Location | If DataForSEO SERP removed |
|-------|----------|----------------------------|
| Domain authority block in report | `BusinessVisibilityResults.tsx`, email snapshot | Needs alternate provider or graceful “not included” (already have copy paths). |
| Recommendation | `run-suite.ts` when `referringDomains < 20` | Disappears without summary API (~$0.02/call, 24h cache). |
| Enable flag | `backlinksSummaryEnabled()` / env | Can stay DataForSEO-only subsystem. |

**Decision:** Do **not** remove backlinks in this PR. Optional future: `BACKLINKS_PROVIDER=dataforseo|off` with disclosure when off.

## Live HTTP business inference (`live_http`)

Script: `npx tsx scripts/run-live-business-inference-audit.mts`

### express-hovalot.co.il (before → after)

| Field | Before (early live crawl) | After (this PR) |
|-------|---------------------------|-----------------|
| Name | `✅ אודות` / `דירות ומשרדים` | `null` — user should confirm (`verifyBusinessName: true`) |
| Areas | `ירושלים והסביבה` | unchanged |
| Phrases | Brand/leaked / fragment noise | `הובלת דירה בירושלים`, `שירותי הובלה בירושלים`, `הובלות בירושלים` |
| vs fixture | Fixture still expects `אקספרס הובלות` from saved HTML | Live homepage uses widget H1/nav noise; title/JSON-LD path improved in code |

### Other targets (after, snapshot)

| Site | Name | verify name | Phrases (3) | Notes |
|------|------|-------------|-------------|--------|
| sov-spa.co.il | S.O.V Beauty Spa | no | עיסוי ראש יפני/עם מים + פנים ברמת גן | high confidence |
| menofeyhasdai.co.il | חסדאי מנופי הרמה | no | מנוף … תל אביב / מרכז | high confidence |
| adwrks.co.il | Adwrks 365 | no | SEO / בניית אתרים / בוטיק | agency positioning OK on service scan |
| insytix.co | Insytix | no | Weak: `Featured articles` only | English marketing noise — verify offerings UI |
| steimatzky.co.il (store) | סטימצקי | yes | Promo lines — weak discovery phrases | store crawl works (ikea blocked) |
| landing (website-building) | Adwrks 365 | no | בניית אתרים / portfolio framing | page-local WB OK |

## Preflight, quota, server-side limits

| Scenario | Behaviour |
|----------|-----------|
| Provider `off` | Preflight OK, no paid SERP (`provider-preflight.test.ts`). |
| Zero balance | `provider_unavailable` **503** before cookie consume. |
| Timeout / unreachable | Same 503 path. |
| Daily limit (429) | Signed cookie + **production IP bucket** in `search-visibility/quota.ts` (not only deletable cookie). |
| Partial visibility report | `partial: true`; GA4 **complete** only if `visibilityCheckSucceeded()` — organic rank or usable AI row. |

Tests: `provider-preflight.test.ts`, `visibility-check-outcome.test.ts`.

## GA4 funnel (unchanged conversions)

| Event | Notes |
|-------|--------|
| `lead_submit` | Unchanged. |
| `site_check_complete` | Unchanged. |
| `visibility_check_start` | On run start. |
| `visibility_check_complete` | Once per `checkId` after real success (`visibilityCheckSucceeded`). |
| `visibility_check_failed` | invalid_queries / daily_limit / provider / network / `no_usable_results`. |

No Google Ads conversion tag changes.

## Campaign safety (proposal — no auto-pause)

1. **Monitoring:** Log `[visibility-preflight:*]` + optional `VISIBILITY_ALERT_WEBHOOK` (Slack/email) when preflight fails or balance &lt; threshold.
2. **Landing/API flag:** If `SEARCH_VISIBILITY_PROVIDER=off` or repeated 503, show maintenance copy on tool — **do not** auto-pause Google Ads campaigns.
3. **Human gate:** Campaign pause/hold only after manager acknowledges alert (Playbook link in runbook).
4. **Spend cap:** Keep `VISIBILITY_PROBE_MAX_USD` for scripts; production daily quota unchanged.

## Capability matrix (unchanged gist)

| Capability | DataForSEO | Scrapingdog |
|------------|------------|-------------|
| Organic + AI Overview | Integrated | Docs + probe script |
| IL city codes | `dataforseo-locations-il.json` | String `location` / `uule` — regression risk |
| Public profile SERP | Production | Probe only, `not_run` |
| Backlinks summary | Production | **No equivalent** |
| Per-task USD cost | Yes | Credits → plan USD |

## Files (this continuation)

- Inference: `business-name-quality.ts`, `brand-identity.ts`, `infer-profile.ts`, `build-visibility-phrases.ts`
- GA4 gate: `visibility-check-outcome.ts`, `SiteCheckTool.tsx`
- Quota: `search-visibility/quota.ts`, `api/business-visibility/route.ts`
- Scripts: `run-live-business-inference-audit.mts`, `run-scrapingdog-public-profile-probe.mts`
- Tests: `business-name-quality.test.ts`, `provider-preflight.test.ts`, `visibility-check-outcome.test.ts`

## Next steps before any prod switch

1. Valid credentials → re-run comparison + public-profile probe; attach JSON to this doc.
2. Implement `scrapingdog-provider.ts` behind `SEARCH_VISIBILITY_PROVIDER=scrapingdog` on Preview only if matrix within tolerance.
3. Keep DataForSEO for backlinks (+ profile SERP until probe passes).
4. Owner sign-off on gaps, cost per check, and campaign runbook.