# PR #57 — Post-deploy log review (public-profile-search & backlinks-summary)

After a live visibility check on Production, grep Vercel function logs (site-check / business-visibility route).

## Patterns

```text
[business-visibility:<checkId>] public-profile-search {"endpoint":"serp/google/organic/live/advanced",...}
[business-visibility:<checkId>] backlinks-summary {"endpoint":"backlinks/summary/live",...}
```

## Fields (server-only)

| Field | Meaning |
|--------|---------|
| `http` | HTTP status from DataForSEO |
| `apiStatusCode` | Top-level JSON `status_code` (20000 = OK) |
| `taskStatusCode` | `tasks[0].status_code` |
| `taskStatusMessage` | Task error text |
| `taskId` | Correlate in DataForSEO console |
| `failureReason` | `api_*`, `task_*`, `http_*`, `parse_unavailable`, `TimeoutError`, … |
| `itemCount` | SERP organic items (public search) |
| `rank` / `backlinks` / `referringDomains` | Backlinks summary success |

## Legacy incident (b540d84a-6abf-4d62-8350-4b9b7faed8d1)

Pre–PR #57: `public-profile-search no_results http=— err=—` with **no** `failureReason`. Same check: **three organic tasks 20000** — credentials were valid for organic live; public-profile/backlinks failure cause must be read from new logs, not inferred from local 401.

## Interpretation cheat sheet

- `failureReason: "missing_result"` + `taskStatusCode` 402xx — often backlinks product/balance/access.
- `searchRan: true`, `itemCount: 0` — SERP OK, no classifiable profile URLs in top results.
- `reason=api_40100` on public search only — unlikely on Production if organic 20000 on same report; compare payloads (depth, `load_async_ai_overview`, etc.).