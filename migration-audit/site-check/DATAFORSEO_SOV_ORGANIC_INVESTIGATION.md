# DataForSEO organic SERP — SOV production investigation (2026-12-04)

Context: visibility report `f7a3b7ba-9b53-445b-a5f7-e6e425f918f7`, ~12:10 Israel time, customer SOV SPA (Ramat Gan).

## Observed rankings (provider)

| Phrase | Result in report |
|--------|------------------|
| עיסוי ראש יפני | Position 1 |
| עיסוי ראש עם מים | Not in organic sample |
| טיפולי יופי לפנים | Not in sample |

Request parameters logged: `location_code: 1007897` (Ramat Gan), Hebrew, mobile.

Example task id (עיסוי ראש עם מים): `12041009-3350-0139-0000-4662ba3d9a3c`.

## Findings

### 1. `gl=IE` in `check_url`

DataForSEO returns a Google `check_url` on each result. For this run it included `gl=IE` even though the search location was Ramat Gan, Israel (`location_code` 1007897).

- **Our code** sends only `location_code`, `language_code`, `device`, and keyword — we do **not** set `gl` on the API task.
- `gl` on `check_url` is part of Google's preview URL template from the provider; it is **not** proof that the crawl used Ireland as the market.
- **Action:** Compare rankings using the same `location_code`, language, and device in rank tracking; use provider logs (`[visibility-provider-trace]`) for task id and `check_url` when opening a support ticket.

### 2. All organic rows marked `from_web`

With `DATAFORSEO_RESOLVE_POISONED_RESULTS=true`, corrected listings include `checks: ["from_web"]`. In this run **all 20** organic rows per phrase were `from_web`.

- Meaning: DataForSEO refreshed poisoned SERP snapshots (Web-mode correction), not a separate “web search” product.
- **Impact:** The organic list may differ from a manual browser session without poisoned correction, or from another SERP provider.
- **We do not** disable poisoned correction or alter `location_code` to “fix” rankings — that would change provider behaviour without customer approval.

### 3. Missing site on “עיסוי ראש עם מים”

Manual Google (same city) showed the site on page 1; the provider sample did not include the domain.

Possible explanations to raise with DataForSEO support:

- Poisoned / `from_web` refresh returning a different organic set than live Google.
- SERP carousel / local pack not represented in organic `items` the same way as in browser.
- Timing and personalization differences (provider datacenter vs user browser).

**Support ticket draft (English):**

> Task `12041009-3350-0139-0000-4662ba3d9a3c`, keyword «עיסוי ראש עם מים», `location_code` 1007897, `language_code` he, mobile live advanced.  
> Report id `f7a3b7ba-9b53-445b-a5f7-e6e425f918f7`.  
> All 20 organic items include `from_web` with `resolve_poisoned_results: true`.  
> `check_url` shows `gl=IE` — please confirm intended geo for this `location_code` and whether `from_web` correction can exclude domains visible in standard Google SERP for the same parameters.  
> Customer domain `sov-spa.co.il` ranks on page 1 in manual search but was absent from organic items.

## Product changes (this PR)

- User-facing **organic sampling note** in report + email (location, depth, `from_web`, `gl` disclaimer).
- Recommendations stress **sample context** and **manual verification** before promoting phrases that were “not found”.
- No paid re-runs; no API payload changes.