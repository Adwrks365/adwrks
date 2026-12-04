# SOV SPA — live DataForSEO experiment

**Status: completed** (Vercel Preview, server-side DataForSEO credentials via `vercel curl`; temporary audit route removed after persist).

Ran: 2026-12-04T11:25:45.896Z · Spent: **$0.0280** · Cap: $0.1

## Locations audit (free)

- API cost: $0
- Curated code issues after sync: **0** (148 cities in snapshot; **Karmiel `1008012`** in curated list)
- Cosmetic fix applied: `Giv'atayim` label vs API spelling

## Comparison table

| Scenario | Location | Device | Poisoned | se_domain | Rank | URL | Depth | gl | from_web | Cost USD | Row state | AI overview |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mobile_ramat_gan_poisoned | Ramat Gan | mobile | true | auto → google.com | 13 | https://sov-spa.co.il/blog/head-mass | 20 | IL | 20/20 | 0.006 | found | shown_site_cited |
| mobile_ramat_gan_no_poisoned | Ramat Gan | mobile | false | auto → google.com | — | — | 19 | IL | 0/19 | 0.004 | not_found | not_shown |
| desktop_ramat_gan | Ramat Gan | desktop | true | auto → google.com | 19 | https://sov-spa.co.il/ | 20 | IL | 20/20 | 0.006 | found | not_shown |
| mobile_israel | Israel | mobile | true | auto → google.com | 17 | https://sov-spa.co.il/ | 20 | IL | 20/20 | 0.006 | found | shown_site_cited |
| mobile_ramat_gan_google_co_il | Ramat Gan | mobile | true | google.co.il → google.co.il | 13 | https://sov-spa.co.il/blog/head-mass | 20 | IL | 20/20 | 0.006 | found | not_shown |

## Recommended defaults (all businesses)

- Use city `location_code` from synced GET /locations/il; country 2376 only when the user explicitly chooses countrywide.
- Keep `resolve_goto_urls: true` for all live visibility checks (production parser depends on it).
- Default `resolve_poisoned_results` to off; enable only for investigations (compare poisoned on/off in this audit).
- Request `depth: 20` but report actual organic rows returned; depth 0 is an empty sample, not a ranking failure.
- Keep `load_async_ai_overview: true` and parse AI references even when `asynchronous_ai_overview` is true.
- `se_domain: google.co.il` matched auto domain results for Ramat Gan mobile in this run — still set explicitly for Hebrew IL checks if product owners prefer.
- When poisoned correction is on, expect high `from_web` counts; do not treat as customer-facing signal.
- Poisoned off (mobile_ramat_gan_no_poisoned): rank=—, depth=19 — use as baseline for organic lists when correction is disabled.