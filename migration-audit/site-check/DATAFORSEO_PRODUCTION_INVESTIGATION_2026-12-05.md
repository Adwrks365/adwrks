# DataForSEO — Public Search & Backlinks Production Investigation (2026-12-05)

**Check ID:** `b540d84a-6abf-4d62-8350-4b9b7faed8d1`  
**Report time (IL):** 2026-12-05 13:26 · **UTC window requested:** 11:20–11:30  
**Deployment:** PR #56 (`88149a7`) on Production  
**Site:** SOV SPA (`sov-spa.co.il`) — SOV beauty spa, Ramat Gan area

---

## 1. Findings (root cause)

### Symptom: `public-profile-search no_results http=— err=—`

This log line means **both** public SERP queries returned `null` from our fetch helper **without** recording HTTP status or a transport error (`lastHttp` / `lastError` stayed empty).

In `search-public-profiles.ts` (pre-fix), a query was treated as “no response” when:

```text
HTTP 2xx → JSON parsed → `tasks[0].result[0]` missing
```

DataForSEO often returns **HTTP 200** with:

- top-level `status_code` ≠ `20000`, or  
- `tasks[0].status_code` ≠ `20000` and an empty `result` array,

without raising HTTP errors. The handler **did not read** `status_code` / `status_message` or `task.id`, so failures looked like “no data” instead of provider errors.

**Customer impact:** `answeredQueries === 0` → copy fell back to “חיפוש פרופילים ציבורי לא היה זמין” (same as missing credentials), and `searchRan: false`, even though credentials existed and the API may have responded.

**Task history (11:20–11:30 UTC):** Vercel logs for this check did **not** include DataForSEO `taskId` before this fix, so tasks cannot be correlated in the DataForSEO console retroactively. After deploy, grep Vercel for:

```text
[business-visibility:b540d84a-6abf-4d62-8350-4b9b7faed8d1] public-profile-search
```

New structured lines include `taskId`, `apiStatusCode`, `taskStatusCode`, `taskStatusMessage`, `durationMs`, `failureReason`.

**Likely provider causes to confirm in dashboard** (once `taskId` appears in logs):

| Area | Typical DataForSEO signals |
|------|----------------------------|
| Auth | `40100` — login not authorized for endpoint |
| Billing / product | `402xx` — insufficient balance or Backlinks API not enabled on account |
| Task | `40501` / `404xx` — no results, invalid target, rate limits |
| SERP load | Timeouts with `resolve_goto_urls` on slow tasks (would log `TimeoutError`, not `—`) |

Local probe with repo `.env.dataforseo` returned `40100` (stale local credentials) — **not** representative of Production.

### Backlinks Summary without metrics

Same class of issue at parse time: failures set `available: false` and a **customer-safe** note, but **no structured server log** with `taskId` / `status_code`. Customer saw “מדדי סמכות האתר אינם זמינים כרגע” (resilience from PR #56) without operator visibility.

Possible production causes (verify via new logs on next check):

1. Backlinks subscription not active on the DataForSEO account while SERP live works.  
2. `target` `sov-spa.co.il` not present in Backlinks index (task OK but empty metrics).  
3. Task-level error (permissions, balance) with HTTP 200.

Cache (24h) only stores **successful** summaries — failed responses are not cached.

### Profile display (not a DataForSEO bug)

Facebook / Instagram / Google Maps links **discovered on-site** were stored as `needs_verification` (except Maps as `verified`), and the UI badge used **“unverified”** tone — read as failure though the link was found on the site. This is **presentation / status semantics**, separate from public search.

---

## 2. Fixes in PR (code)

| Item | Change |
|------|--------|
| Public search | Parse API + task `status_code` like organic live; log per query; set `enabled: true` on provider failure; customer note: search incomplete, **site links still shown**. |
| Backlinks | Structured log per request with `checkId`, task meta, metrics on success, `parse_unavailable` / HTTP on failure. |
| Logging | `logDataForSeoServerEvent` — server only, keyed by `checkId`. |
| Profiles | New status `site_linked`; label **“קישור לפרופיל שנמצא באתר”**; positive badge; email parity. |

**Unchanged:** AI / organic query sets, location codes, brand detection, quotas, cache TTL, samples off, design layout, Google Ads.

---

## 3. Validation after deploy

1. Run one live SOV SPA visibility check.  
2. In Vercel logs, filter `b540d84a` pattern / new check ID for `public-profile-search` and `backlinks-summary` JSON lines.  
3. Confirm site + email: three backlink metrics OR friendly unavailable note; Facebook/IG/Maps show **site_linked** label when only on-site.  
4. Optional: DataForSEO app → Tasks → filter 11:20–11:30 UTC **after** a new check provides `taskId`s.

---

## 4. Live probe (2026-12-05, PR #57 follow-up)

Script: `web/scripts/run-pr57-live-probe.mts` (errors history 11:15–11:40 UTC + live SERP + backlinks for `sov-spa.co.il`).

| Call | HTTP | API `status_code` | Task `status_code` | Notes |
|------|------|-------------------|-------------------|--------|
| `GET appendix/user_data` | 401 | **40100** | — | Not authorized |
| `POST serp/errors` (window) | 401 | **40100** | — | History unavailable (auth) |
| `POST backlinks/errors` (window) | 401 | **40100** | — | History unavailable (auth) |
| Public search `S.O.V Beauty Spa ישראל` | 401 | **40100** | — | No task |
| Public search `sov-spa.co.il` | 401 | **40100** | — | No task |
| Backlinks summary | 401 | **40100** | — | No metrics |

Artifact (redacted): `migration-audit/site-check/dataforseo-diag/pr57-live-probe.json`.

**Interpretation:**

- Unit test with **HTTP 200 + API `40100`** (empty `tasks`) reproduces the legacy log shape **`no_results http=— err=—`**; with PR #57 the same case logs **`reason=api_40100`**.
- **Likely production root cause:** invalid or mismatched DataForSEO API credentials on Vercel (`40100` in JSON, often with HTTP 200). Local probe also returns **`40100`** for every endpoint.
- Legacy code did not surface `api_40100`, so the report looked like “search unavailable” instead of an auth/configuration issue.
- Local / CLI probe used credentials from `web/.env.dataforseo`; `vercel env run --environment production` on this machine **does not inject** hidden Production secrets (`login_set false`). Vercel project **does** define `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` on Production — runtime on Vercel may still differ from local probe.
- **Operator action:** align local `.env.dataforseo` with [API access](https://app.dataforseo.com/api-access) (API password) and re-run the probe; or confirm Vercel secret values match the dashboard, then re-run one visibility check and read new structured logs.

**Merge gate:** complete a successful live probe (task `20000` + metrics / items) before merging PR #57 to Production.