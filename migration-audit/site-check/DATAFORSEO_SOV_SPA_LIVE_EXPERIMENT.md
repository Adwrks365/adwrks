# SOV SPA — live DataForSEO experiment

**Status: blocked** — live API runs were not executed in the automated session (credentials unavailable locally).

## Credential blocker (no secrets)

| Source | `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` |
|--------|---------------------------------------------|
| Shell environment | Not set |
| `web/.env.local` | Not set (only Vercel OIDC token) |
| `vercel env pull` (development / preview / production) | Keys present but values are `[SENSITIVE]` placeholders — cannot be used for API calls |

Production retains credentials in Vercel **encrypted** secrets; they are not exportable via CLI pull.

### How to run (owner machine)

```bash
cd web
# Create web/.env.dataforseo with DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD (do not commit)
npx tsx scripts/run-dataforseo-audit-live.mts
# Optional: DATAFORSEO_MERGE_CITIES=1 to append Karmiel (+ API discoveries) to curated list
```

Budget cap in script: **$0.10 USD**, **5 scenarios**, **no retries**.

---

## Expected comparison table (populated after successful run)

| Scenario | Location | Device | Poisoned | se_domain | Rank | URL | Depth | gl | from_web | Cost USD | Row state |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| *pending* | | | | | | | | | | | |

Artifacts on success: `migration-audit/site-check/dataforseo-diag/sov-spa/*.json`, `SOV_SPA_COMPARISON.json`, `DATAFORSEO_LOCATIONS_IL_AUDIT.json`.

---

## Recommended DataForSEO defaults (all businesses) — code + prior prod incident

Based on integration review and production trace `f7a3b7ba` (until live matrix confirms):

| Setting | Recommendation |
|---------|------------------|
| `location_code` | City code from synced `GET /locations/il` when user picks a city; **2376** only for explicit countrywide |
| `se_domain` | **`google.co.il`** for Hebrew + Israel city/country checks (validate in live matrix vs auto) |
| `resolve_goto_urls` | **Keep on** — required for honest domain match (redirect handling) |
| `resolve_poisoned_results` | **Default off** globally; enable only when investigating poisoned SERP, with disclosure that results may differ and `from_web` may dominate |
| `load_async_ai_overview` | **On** when reporting AI overviews; parse references even when `asynchronous_ai_overview: true` |
| `depth` | **20** request; display **actual** organic count returned (0 = no sample, not a ranking gap) |
| Curated cities | **Sync from API**; include **Karmiel** and wave-1 cities to avoid silent countrywide fallback |

Do not send support ticket until live matrix + owner review (per instructions).