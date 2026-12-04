# DataForSEO organic SERP — SOV production investigation (2026-12-04)

**Status: open** — awaiting DataForSEO explanation. Do **not** send the support draft below without owner approval.

Context: visibility report `f7a3b7ba-9b53-445b-a5f7-e6e425f918f7`, ~12:10 Israel time (Asia/Jerusalem), customer SOV SPA (Ramat Gan).

## Observed rankings (provider sample)

| Phrase | Result in report |
|--------|------------------|
| עיסוי ראש יפני | Position 1 |
| עיסוי ראש עם מים | Not in organic sample |
| טיפולי יופי לפנים | Not in sample |

Request parameters logged: `location_code: 1007897` (Ramat Gan), `language_code: he`, `device: mobile`.

Task id (עיסוי ראש עם מים): `12041009-3350-0139-0000-4662ba3d9a3c`.

Server logs: `[visibility-provider-trace]` and `[visibility-serp-diagnostic]` for check id `f7a3b7ba-9b53-445b-a5f7-e6e425f918f7`.

## Manual comparison (unverified)

A stakeholder reported seeing `sov-spa.co.il` on page 1 in manual Google for «עיסוי ראש עם מים». **We have not verified** that the manual search used the same city, language, device, signed-out context, and time as the automated check. Do not treat manual vs provider as a controlled A/B until documented.

## Technical findings (internal only — not shown to customers)

### 1. `gl=IE` in `check_url`

DataForSEO `check_url` on results included `gl=IE` while `location_code` was 1007897 (Ramat Gan).

- Our tasks send `location_code`, `language_code`, `device`, keyword — we do **not** set `gl`.
- Open question for support: intended geo for `location_code` 1007897 and relation of `gl` on `check_url` to crawl geo.

### 2. All organic rows marked `from_web`

With `DATAFORSEO_RESOLVE_POISONED_RESULTS=true`, all **20** organic rows per phrase had `checks: ["from_web"]` (poisoned-SERP / Web-mode correction).

### 3. Missing domain on «עיסוי ראש עם מים»

`sov-spa.co.il` absent from organic `items` in the provider response despite stakeholder manual observation (see unverified note above).

---

## Support ticket draft (English) — **do not send without approval**

**Subject:** Live organic advanced — `location_code` 1007897, all `from_web`, missing domain, `gl=IE` on check_url

Hello DataForSEO Support,

We are investigating a mismatch between your Live Google Organic Advanced results and a customer’s expectations (internal report id `f7a3b7ba-9b53-445b-a5f7-e6e425f918f7`, 4 Dec 2026 ~10:10 UTC).

**Example task**  
- Task id: `12041009-3350-0139-0000-4662ba3d9a3c`  
- Keyword: עיסוי ראש עם מים  
- `location_code`: 1007897 (Ramat Gan, Israel)  
- `language_code`: he  
- `device`: mobile  
- Endpoint: `/v3/serp/google/organic/live/advanced`  
- Our payload includes `resolve_poisoned_results: true` and `resolve_goto_urls: true`.

**Questions**

1. For `location_code` 1007897, why does `check_url` in the result include `gl=IE`? Does that parameter reflect the crawl geo or only a preview URL template?
2. In this task, all 20 organic items include `from_web` after poisoned correction. Is that expected for every row when `resolve_poisoned_results` is enabled? Could correction change which domains appear compared to an uncorrected SERP?
3. Domain `sov-spa.co.il` was not present in organic items for this keyword/location/device, while a separate manual search (not yet verified for identical parameters) suggested page-1 visibility. Can you confirm whether your SERP for the parameters above should include that domain, or share raw organic URLs from the task?

We have full `[visibility-provider-trace]` JSON for this check if you need additional fields.

Thank you,  
Adwrks 365

---

## Customer-facing product (PR #51)

- Report and email show **location, language, device, check time, organic depth** + short disclaimer (no API jargon).
- Recommendations: **verify ranking** before page changes; single check ≠ absent from Google.
- No paid re-runs; no API payload changes without approval.