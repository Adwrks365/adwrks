# Scrapingdog vs DataForSEO — visibility tool evaluation (2026-12-07)

**Branch:** `feat/visibility-scrapingdog-evaluation`  
**Status:** Draft PR — **no production provider switch** until owner approval after live parity tests.

## Executive summary

| Area | Finding |
|------|---------|
| **Organic SERP + rank** | Scrapingdog can return organic results (advance + mobile ≈10 credits/query). DataForSEO gives depth 20, `location_code`, task cost in USD, poisoned-result correction, `resolve_goto_urls`. |
| **AI Overview** | Both support async second fetch; Scrapingdog uses `scrapingdog_link` (2‑minute TTL). DataForSEO `load_async_ai_overview` is already integrated in `dataforseo-live-task.ts`. |
| **Local pack** | DataForSEO advanced items include local/maps types; Scrapingdog documents local in advanced search — needs live QA vs our parser. |
| **Public profile SERP** | Still DataForSEO-only (`search-public-profiles.ts`). No Scrapingdog adapter in this PR. |
| **Backlinks / domain authority** | DataForSEO Backlinks summary (`domain-authority.ts`). **No Scrapingdog equivalent** in reviewed docs. |
| **IL city targeting** | DataForSEO curated `dataforseo-locations-il.json` + numeric codes. Scrapingdog uses `location` string / `country=il` / `google.co.il` — different model, higher regression risk. |
| **Full replacement?** | **Not recommended today** without a second provider for backlinks + profile SERP + proven IL city parity and a unified `VisibilityRow` parser. Scrapingdog remains a candidate for **organic+AI SERP** after side-by-side live matrix. |

## What the product uses from DataForSEO today

| Capability | Code | Endpoint / behaviour |
|------------|------|----------------------|
| Organic rank (depth 20) | `dataforseo-live-task.ts` | `POST …/serp/google/organic/live/advanced` |
| AI Overview | Same task, `load_async_ai_overview` | `ai_overview` item types in `parse-serp-items.ts` |
| Redirect / poisoned URLs | `dataforseo-request-options.ts` | `resolve_goto_urls`, `resolve_poisoned_results` |
| Geo (IL country + cities) | `provider-search-location.ts`, `data/dataforseo-locations-il.json` | `location_code` |
| Public listings search | `search-public-profiles.ts` | Live organic advanced (2 queries/check) |
| Domain metrics | `domain-authority.ts` | `POST …/backlinks/summary/live` |
| Balance guard (this PR) | `provider-preflight.ts` | `GET …/appendix/user_data` before paid run |

## Scrapingdog mapping (documentation review)

| Need | Scrapingdog | Notes |
|------|-------------|-------|
| Organic results | `GET /google?advance_search=true&mob_search=true` | ~10 results/page (Google limit per their docs) |
| Hebrew / EN | `language`, `country`, `domain=google.co.il` | `iw` / `he` — verify on live matrix |
| City | `location=Jerusalem,Israel` or `uule` | No numeric `location_code`; must validate against DataForSEO for same queries |
| AI Overview inline | `ai_overview.text_blocks` in search JSON | Distinguish `missing` vs `async_link` vs provider error |
| AI Overview async | `GET /google/ai_overview?url=` | 2‑minute expiry; race with parallel queries |
| Competitors | Organic `organic_results[]` | Same as DFS for domain match logic after normalizing URLs |
| Backlinks | — | **Gap** |
| Cost model | Credits (5/10 per request) | Convert to USD per plan; DFS returns `cost` per task |

## Live API tests (this run)

Command (owner machine):

```bash
cd web
# DATAFORSEO: web/.env.dataforseo (existing)
# SCRAPINGDOG: add to web/.env.local (never commit):
#   SCRAPINGDOG_API_KEY=...
npx tsx scripts/run-scrapingdog-dataforseo-comparison.mts
```

**2026-12-07:** `DATAFORSEO_*` present in `web/.env.dataforseo`. **`SCRAPINGDOG_API_KEY` not configured** — script wrote  
`migration-audit/site-check/scrapingdog-diag/comparison-latest.json` with `missingCredentials` only. **No mock data claimed as live proof.**

After adding `SCRAPINGDOG_API_KEY`, re-run the script and attach the updated JSON to this doc.

### Configuring secrets safely

| Variable | Where |
|----------|--------|
| `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` | Vercel Production + `web/.env.dataforseo` (local) |
| `SCRAPINGDOG_API_KEY` | Vercel Preview for experiments; `web/.env.local` locally |
| `SEARCH_VISIBILITY_PROVIDER` | `live` (production stays DataForSEO); do **not** set `scrapingdog` in prod until approved |

## Business identification & phrases (QA — regression fixtures)

| Scenario | Before (reported) | After (fixture / logic) |
|----------|-------------------|-------------------------|
| express-hovalot.co.il | Name «אודות», green verify | `MovingCompany` + `og:site_name`; nav «אודות» blocked via `isNavigationLabel` |
| Activity area | «ירושלים, ירושלים והסביבה» | `formatServiceAreasForDisplay` → «ירושלים והסביבה» |
| Phrases | Brand/marketing/long tail | 3 local queries e.g. `הובלת דירה בירושלים` — no brand; `servicesForDisplay` drops bare «הובלות» |
| Verified UI | Implied certainty | Green hint only if `confidence === "high"` and `!verifyBusinessName` |

Regression tests: `infer-profile.test.ts` (express + אודות), `build-visibility-phrases.test.ts`, `format-service-areas-display.test.ts`.

## Budget & abuse (this PR)

- **Preflight:** `preflightPaidSearchProvider()` calls DataForSEO `user_data` before consuming daily cookie quota (`business-visibility/route.ts`).
- **Existing:** signed cookie daily limit (`quota.ts`), 429 `daily_limit`, manual check CTA copy unchanged.
- **Not in scope:** admin email alerts (needs owner channel); SERP result caching (design only — recommend Redis/KV keyed by query+location+day).

## Recommendation

1. Add `SCRAPINGDOG_API_KEY` and run `run-scrapingdog-dataforseo-comparison.mts` for the 3 matrix queries (+ optional full check cost estimate).
2. If organic+AI ranks align within acceptable tolerance on IL mobile, implement a **secondary** `scrapingdog-provider.ts` behind `SEARCH_VISIBILITY_PROVIDER=scrapingdog` on Preview only.
3. Keep DataForSEO for **backlinks** and **public profile search** until Scrapingdog (or another API) covers them.
4. Do **not** remove DataForSEO from production without owner sign-off on gaps above.

## Files touched (implementation)

- Business inference: `business-name-inference.ts`, `service-candidates.ts`, `infer-profile.ts`, `format-service-areas-display.ts`
- Phrases: `build-visibility-phrases.ts`
- UX: `VisibilityPhraseConfirm.tsx`, `copy.ts`, `globals.css`
- Budget: `provider-preflight.ts`, `api/business-visibility/route.ts`, `SiteCheckTool.tsx` (provider message)
- Probe: `scripts/run-scrapingdog-dataforseo-comparison.mts`