# DataForSEO API accuracy audit (2026-12-04)

Branch: `audit/dataforseo-api-accuracy`  
Scope: integration review vs [Live Organic Advanced](https://docs.dataforseo.com/v3/serp/google/organic/live/advanced/) and [IL locations](https://docs.dataforseo.com/v3/serp/google/locations/).  
**No production deploy, no paid SERP runs in CI, no merge without approval.**

---

## Executive summary

| Area | Verdict |
|------|---------|
| Organic rank parsing (`rank_group`) | **OK** in code; tests cover SERP-feature inflation |
| Domain / subdomain / redirects | **OK** with known limits on opaque `google.com/goto` |
| Organic depth reporting | **Fixed in PR** — no `ORGANIC_DEPTH` back-fill when SERP empty or provider failed |
| AI overview async flag | **Fixed in PR** — parse references when content present |
| `se_domain` | **Gap** — not set; optional env `DATAFORSEO_SE_DOMAIN` added for experiments |
| IL city codes (curated) | **Needs live sync** — `GET /locations/il` is free but requires credentials (not run in this session) |
| `gl=IE` on `check_url` | **Likely provider/preview URL** — unrelated ISO Ireland vs `location_code` 2376 Israel |
| Silent location fallback | **Partial gap** — step 2 custom unsupported no longer inherits picker city; country-wide `defaultPickerValue` for unlisted settlements (e.g. כרמיאל) remains |

---

## 1. Location validation

### What we send

- Country IL: `location_code` **2376** (`DATAFORSEO_IL_COUNTRY_CODE`).
- Cities: curated table `web/src/lib/search-visibility/data/dataforseo-locations-il.ts` (30 cities).
- Request payload: `location_code`, `language_code`, `device`, `keyword`, `depth: 20` — **no `gl`**, **no `se_domain`** unless `DATAFORSEO_SE_DOMAIN` is set.

### Spot-check (curated codes)

| City | Curated `location_code` | Notes |
|------|-------------------------|--------|
| רמת גן | 1007897 | SOV production case |
| ירושלים | 1007978 | Express / ADWRKS regressions |
| תל אביב | 1023191 | |
| חיפה | 1007852 | |
| כרמיאל | *missing* | Agency locality in schema; **not** in curated picker — `matchIsraelSearchCity("כרמיאל")` → null → may default to **countrywide** search |

### Free verification (owner / CI with secrets)

```bash
node scripts/audit-dataforseo-locations-il.mjs
```

Writes:

- `web/src/lib/search-visibility/data/dataforseo-locations-il.json` (full IL cities from API)
- `migration-audit/site-check/DATAFORSEO_LOCATIONS_IL_AUDIT.json` (spot checks + mismatch list)

Unit: `dataforseo-locations-il.audit.test.ts` (spot codes + optional snapshot alignment).

### `gl=IE` hypothesis

- Production `check_url` showed `gl=IE` with `location_code` 1007897 (Ramat Gan).
- DataForSEO docs: `check_url` is a direct link to SERP for manual verification; `gl` is a Google URL parameter (ISO region), **not** set by our POST body.
- Ireland’s ads location code in docs is **2372** — `IE` may be a template/default on `google.com` URLs, not crawl geo. **Confirm with support** (draft in `DATAFORSEO_SOV_ORGANIC_INVESTIGATION.md`).

### `se_domain`

- Docs: optional; otherwise chosen from location + language. For IL Hebrew, **`google.co.il`** is a reasonable explicit experiment.
- Production: omitted today. PR adds `DATAFORSEO_SE_DOMAIN` for controlled tests only.

### Silent fallback (settings)

| Path | Behavior | Risk |
|------|----------|------|
| Step 2 custom settlement unknown | `blocked: true`, selection country (fixed in PR — no picker city) | UI must block run |
| `defaultPickerValue` for כרמיאל address | No city match → may pick service area or **country** | User thinks “local” but API is countrywide |
| `selectionFromPickerValue` invalid `city:` id | Falls back to **country** | Tampered picker value |
| `resolveIsraelProviderLocation` unknown code | Still sends client-supplied code | Rare; API may accept codes not in curated list |

**Recommendation (follow-up):** surface “unsupported settlement” when `physicalLocation` / service area names a city not in synced IL list; expand curated list after `locations/il` sync (include Karmiel).

---

## 2. Organic SERP parsing

### Code path

`dataforseo-provider.ts` → `parseSerpItems` / `topOrganicForTrace` / `serpResultHost` / `resolveSerpUrl`.

| Rule | Status |
|------|--------|
| Position uses `rank_group` only | **OK** (`organicRank`) |
| Subdomains / `www` | **OK** (`hostIs`, `host.endsWith(.domain)`) |
| Google redirect URLs | **OK** — unresolved → `organicUnverified`, not “not found” |
| `from_web` / poisoned | Traced in `providerTrace`; customer copy does not expose |
| Empty `items` / zero organic | **Fixed** — `organicDepthChecked: 0`, not 20 |
| HTTP / task errors | **Fixed** — `organicDepthChecked: 0` + `partialError` |
| Valid SERP, site absent | `not_found` with actual depth count |

### Summary / recommendations

- `organicRowState`, `scoreGoogleOrganic`, `report-summary` already treat `partialError` and `organicUnverified` separately.
- Customer depth display uses per-row counts (PR #51 + this branch).

**Our bug (fixed):** treating requested depth 20 as “checked” when provider returned 0 organic rows or failed.

**Possible provider gap:** all 20 rows `from_web` with poisoned correction; domain missing vs manual search — still **open** (investigation doc).

---

## 3. Google AI Overviews

- We request `load_async_ai_overview: true` (+ ~$0.002/phrase per docs).
- **Bug (fixed):** early `if (asynchronous_ai_overview) → unverified` **before** reading `references`.
- **Docs:** `asynchronous_ai_overview` describes load path; with `load_async_ai_overview: true`, content should be present when charged.
- Regression: `parse-serp-items.test.ts` — async flag true + references → `shown_site_cited`.

---

## 4. Controlled experiment (sov-spa) — not executed

Script: `web/scripts/diagnose-sov-spa-dataforseo.mjs`

| # | Scenario | ~USD |
|---|----------|------|
| 1 | Mobile Ramat Gan, poisoned on | ~0.006 |
| 2 | Mobile Ramat Gan, poisoned off | ~0.004 |
| 3 | Desktop Ramat Gan, poisoned on | ~0.006 |
| 4 | Mobile Israel country, poisoned on | ~0.006 |
| 5 | Mobile Ramat Gan + `se_domain=google.co.il` | ~0.006 |

**Estimated total: ~$0.028 USD** (5 live advanced tasks with async AI + goto; poisoned adds ~$0.002 each when on).

**Approval required before:**

```bash
cd web
set DATAFORSEO_EXECUTE=1
node scripts/diagnose-sov-spa-dataforseo.mjs
```

Artifacts → `migration-audit/site-check/dataforseo-diag/sov-spa/*.json` (request, raw items, `check_url`, cost, domain match).

---

## 5. Regression tests (generic)

Run:

```bash
cd web
npx tsx --test "src/lib/search-visibility/**/*.test.ts" "src/lib/business-visibility/**/*.test.ts"
```

Includes: express-hovalot goto, mock-express depths, SOV/ADWRKS AI phrase regression (`business-visibility-regression.test.ts`), location spot-check audit test.

---

## Classification of open SOV mismatch

| Item | Our code | Settings | Provider |
|------|----------|----------|----------|
| Missing domain on one phrase | Parsing verified generic | poisoned + mobile + Ramat Gan | **Open** |
| `gl=IE` on check_url | N/A | N/A | **Open** |
| All `from_web` | Logged only | `DATAFORSEO_RESOLVE_POISONED_RESULTS` | **Open** |
| כרמיאל not in picker | Product gap | Curated list | N/A |
| Async AI falsely unverified | **Fixed in PR** | `load_async_ai_overview` | N/A |
| Depth 20 when empty | **Fixed in PR** | | N/A |

---

## Out of scope (unchanged)

Backlinks live, quota changes, Google Ads campaign, production merge.