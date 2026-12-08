# Scrapingdog as a selectable visibility provider

Date: 2026-12-07. Branch from main `dd8426f`. Production provider was not changed.

## Decision

Do not switch production from DataForSEO yet. Scrapingdog can answer Hebrew Google.co.il searches for Jerusalem and return organic rows plus a local pack, but a full free-check replacement is not proven.

## What was implemented

- `SEARCH_VISIBILITY_PROVIDER=dataforseo|live` keeps DataForSEO. `scrapingdog` uses Scrapingdog only. `off` and `VISIBILITY_KILL_SWITCH=on` make the paid step unavailable. Unset stays off.
- Desktop sends `advance_search` only. Mobile sends `mob_search` only. Both flags together are not sent.
- Google `/goto` links are resolved from `url`, `q`, `adurl`, or `u`. If the target is not an http URL, the row uses `displayed_link` as the domain. A redirect that still has no domain is not shown as a competitor and the row is marked `unresolved_url`.
- Missing AI Overview stays `not_shown`. An async `scrapingdog_link` stays `unverified` with `ai_overview_async` until one follow-up response is read. A short list is `partial_depth`, not a confirmed miss.
- Public-profile search uses Scrapingdog when that provider is selected and does not call DataForSEO.
- Shared credit ledger SQL is in `web/supabase/visibility-budget.sql` for the existing Supabase project. It is not applied. Without that RPC, or without `VISIBILITY_BUDGET_STORE=memory` in tests, Scrapingdog preflight fails closed with `shared_quota_not_configured`.

## Live API, not a Preview UI run

Account balance was read before any search: 75 credits. Four desktop `advance_search` calls were made. No DataForSEO call. No async AI follow-up. No lead. Preview and production env were not switched, so this is not a Preview UI proof.

| Query | HTTP | Time | Depth | Site rank | AI | Local pack | Credits |
| --- | ---: | ---: | ---: | --- | --- | ---: | ---: |
| הובלות בירושלים | 200 | 2.2s | 9 | not in extracted rows | not shown | 3 | 10 |
| הובלת דירות בירושלים | 200 | 2.6s | 9 | not in extracted rows | overview present, site not cited | 3 | 10 |
| הובלת משרדים בירושלים | 200 | 4.2s | 10 | not in extracted rows | not shown | 3 | 10 |
| הובלות בירושלים, after display-domain fallback | 200 | 5.0s | 8 | not in extracted rows | not shown | 3 | 10 |

The first three rows were parsed before the `displayed_link` fallback, so most competitors stayed unresolved. The fourth call, parsed with the fallback, recovered `hovala200.org.il`, `d.co.il`, `midrag.co.il`, and `b144.co.il`. Two rows were still unresolved. `express-hovalot.co.il` was not among the extracted domains. That is a partial result, not a confirmed absence from Google.

Balance after the four searches: 25. Spent: 40. Reserve kept: 20. No credits were purchased.

## Gaps before a full switch

- Organic depth is about 8–10, not 20.
- Some `google.com/goto` rows still have no usable domain. The display fallback keeps the domain and drops the original path.
- One advance search costs 10 credits. A three-phrase check is about 30, before any async AI follow-up.
- Desktop and mobile cannot be requested together.
- Public-profile search is wired but was not live-tested.
- The shared quota table is written and fail-closed, but it is not applied on Supabase, so Preview cannot spend safely yet.
- Scrapingdog does not provide the DataForSEO per-task USD cost. Backlinks stay out of the free check.

## Local checks

- Unit tests: 249 passed, 0 failed. Paid keys were unset.
- Typecheck: passed on the final tree.
- Production build: passed on the final tree.
- Google tag queue: `G-T4TE22LLC1`, `AW-11221673873`, `lead_submit`, `site_check_complete`.
- Site-check smoke: the first cold run timed out before `/api/site-check`. The rerun returned `PR68_SMOKE_OK`.
- Google Tags E2E: failed twice. The homepage title rendered and Next scripts loaded, but `script[data-google-tags="gtag-js"]` was not attached within 20 seconds. Tracking source was not edited. This is not a provider result.

## Production cutover, only after approval

1. Apply `web/supabase/visibility-budget.sql` on the existing Supabase project.
2. Set Preview `SEARCH_VISIBILITY_PROVIDER=scrapingdog` with the daily cap and reserve. Leave production on `dataforseo`.
3. Repeat the Express Hovalot check in the Preview UI and record credits.
4. Switch production only with an explicit approval.

Rollback is an env change: `SEARCH_VISIBILITY_PROVIDER=dataforseo` or `live`, or `VISIBILITY_KILL_SWITCH=on`. No campaign change is required.

## Follow-up without new paid calls

Scrapingdog documents 10 organic results per page. `page=0` and `page=1` are now requested only when the first page includes a next link and returned fewer than 20 organic rows. Each advance or mobile request is 10 credits, so depth 20 is 20 credits per phrase before an async AI follow-up. A failed request releases the reserved credits in the ledger. `google_goto` is not called, because each follow-up is another paid request; opaque redirects use `displayed_link` when it contains a real URL. A partial page does not say the site is absent from Google.

No further Scrapingdog calls were made. Last measured balance remains 25. A minimal live proof needs 40 credits and still leave 20, so the account needs at least 60 before that run. The current shortfall is 35 credits. SQL was not applied. `SUPABASE_URL` on the Adwrks production project is a hidden secret, so the project ref could not be read from the CLI. It is not present on Preview.
