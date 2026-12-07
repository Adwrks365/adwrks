# PR #68 — Summary report (2026-12-07)

**Branch:** `feat/visibility-scrapingdog-evaluation` · **Draft PR #68**  
**No merge, no production provider switch, no Ads/conversion changes.**

## Fixes delivered (this continuation)

| Area | Change |
|------|--------|
| **Backlinks (free check)** | `BUSINESS_VISIBILITY_BACKLINKS` defaults **off**; suite skips paid API unless `=on`. UI removed; professional CTA + existing lead form. Recommendations no longer use referring-domain counts. |
| **Disclaimer** | Hebrew/English automated-results disclaimer on step-1 results, phrase confirm, and full visibility report (info icon, mobile/RTL). |
| **Business inference** | `brandHintFromOfferings` for names like «אקספרס הובלות» from live offerings. |
| **Search phrases** | Local moving templates (3 diverse phrases); store/SaaS fallbacks; marketing noise filter (Insytix/store promos). |
| **Campaign safety** | `notifyVisibilityAdmin` on preflight/API failures (log + optional `VISIBILITY_ALERT_WEBHOOK`); no misleading backlinks scores; `visibility_check_complete` still gated by `visibilityCheckSucceeded`. |
| **Scrapingdog probes** | Fixed `advance_search` ≠ `mob_search`; credit caps; live Hebrew/IL matrix documented (no extra paid calls this pass). |

## Tests run

| Test | Result |
|------|--------|
| `infer-profile.test.ts` | pass |
| `domain-authority-enable.test.ts` | pass (free check off by default) |
| `provider-preflight.test.ts` | pass (existing) |
| `visibility-check-outcome.test.ts` | pass (existing) |
| `npm run typecheck` / `npm run build` | run before push |

## API cost measured

| Provider | Session | Notes |
|----------|---------|--------|
| **Scrapingdog** | ~40–50 credits (est.) | 2 successful Hebrew IL matrix + diag; **no new calls** after cap fix without owner approval. Reserve ≥20 credits per policy. No official balance API in docs reviewed — use dashboard. |
| **DataForSEO** | **$0** (HTTP **401** local creds) | **No retry** with stale credentials. Production secrets not pullable via Vercel CLI. Side-by-side organic rank **blocked** until local `.env.dataforseo` matches dashboard. |

## Scrapingdog vs DataForSEO — evidence (existing responses only)

| Topic | Finding (`live_provider_api` / diag) |
|-------|--------------------------------------|
| **google.com/goto** | Ranks 2–5 often redirect URLs; need `google_goto` resolve (like DFS `resolve_goto_urls`) before competitor domain match. |
| **AI Overview** | Jerusalem query: `missing`; Ramat Gan: `async_link` — second endpoint costs extra credits; not fetched in cap run. |
| **IL city** | `location=Jerusalem,Israel` / `Ramat Gan,Israel` + `google.co.il` + `iw` returned 200. |
| **Mobile** | Cannot combine `mob_search` + `advance_search`; use `SCRAPINGDOG_SEARCH_MODE=mobile` OR `advance` (DFS uses mobile). |
| **Depth ~20** | Advance response ~5–9 organic rows per call; pagination via `scrapingdog_pagination` — multiple credits for 20. |
| **Public profiles** | Feasible via same SERP API; probe script ready, **not_run** (credit reserve). |
| **Not found vs failure** | HTTP 400 + message = param error; HTTP 200 empty organic = possible true gap; `partialError` on rows = provider/timeout (existing product model). |

## DataForSEO replacement recommendation

| Scope | Recommendation |
|-------|------------------|
| **Full replacement** | **Not ready** — no live DFS comparison; backlinks decoupled to pro tier; goto URL parsing; IL city codes; profile SERP parity; AI async handling. |
| **Partial (candidate)** | Scrapingdog for **organic + AI SERP only** on Preview after owner approves budget and DFS matrix matches. |
| **Keep on DFS** | Backlinks pro check (`BUSINESS_VISIBILITY_BACKLINKS=on`), public-profile search until Scrapingdog probe passes. |

## Live vs simulation

| Kind | Artifact |
|------|----------|
| `live_http` | `live-inference-audit-latest.json` (gitignored) |
| `live_provider_api` | `scrapingdog-diag/comparison-latest.json` (gitignored) |
| `fixture` | `visibility-regression-html.ts` + unit tests |
| `not_run` | Public-profile probe; DFS organic; Scrapingdog balance API |

## Remaining gaps

1. Valid **DataForSEO** credentials for side-by-side rank/AI.
2. Implement **Scrapingdog `google_goto`** resolver in visibility parser.
3. Owner sets `VISIBILITY_ALERT_WEBHOOK` for campaign monitoring (optional).
4. Professional product flag to enable `BUSINESS_VISIBILITY_BACKLINKS=on` on internal runs only.