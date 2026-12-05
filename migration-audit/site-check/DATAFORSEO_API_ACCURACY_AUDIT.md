# DataForSEO API accuracy audit (2026-12-04)

Branch: `audit/dataforseo-api-accuracy` · PR #52  
Scope: integration review vs [Live Organic Advanced](https://docs.dataforseo.com/v3/serp/google/organic/live/advanced/) and [IL locations](https://docs.dataforseo.com/v3/serp/google/locations/).  
**Live runs completed on Vercel Preview** (server-side credentials; no local secret export). Temporary Preview-only audit endpoint **removed** after the experiment. No production deploy, no merge without approval.

---

## Executive summary

| Area | Verdict |
|------|---------|
| Organic rank parsing (`rank_group`) | **OK** — live SOV scenarios returned consistent ranks when poisoned correction is on |
| Domain / subdomain / redirects | **OK** — blog vs homepage URLs resolved with `resolve_goto_urls` |
| Organic depth reporting | **Fixed in PR** — actual depth per scenario (0–20); poisoned off returned 19 rows, 0 `from_web` |
| AI overview async flag | **Fixed + validated live** — `shown_site_cited` on mobile (poisoned on); parser uses references |
| `se_domain` | **`google.co.il` optional** — same rank/URL as auto (`google.com`) for Ramat Gan mobile; `check_url` uses `gl=IL` in both |
| IL city codes (curated) | **Synced live** — all prior codes were stale; Ramat Gan **1008004**, Karmiel **1008012** added; 148 API cities in snapshot |
| `gl=IE` on historic `check_url` | **Not reproduced** with corrected codes — live `check_url` shows **`gl=IL`** |
| `resolve_poisoned_results` | **Product-critical** — off → site **not found** (0/19 `from_web`); on → rank 13 + 20/20 `from_web` |
| Silent location fallback | **Mitigated** — curated list synced; unsupported settlements still need UX block |

**Live spend:** **$0.0280** / $0.10 cap (5 SERP tasks + free `GET /locations/il`).

Artifacts: `DATAFORSEO_SOV_SPA_LIVE_EXPERIMENT.md`, `dataforseo-diag/SOV_SPA_COMPARISON.json`, `DATAFORSEO_LOCATIONS_IL_AUDIT.json`, `web/src/lib/search-visibility/data/dataforseo-locations-il.json`.

---

## 1. Location validation (live)

### API results (2026-12-04)

- Country IL: **2376** (`Israel`).
- Cities returned: **148** (full snapshot committed).
- Curated table mismatches after sync: **0 code errors**; one cosmetic **name** mismatch fixed (`Giv'atayim`).

| City | Old curated code | Live API code | Status |
|------|------------------|---------------|--------|
| רמת גן | 1007897 | **1008004** | Updated |
| תל אביב | 1023191 | **1008006** | Updated |
| חיפה | 1007852 | **1007973** | Updated |
| ירושלים | 1007978 | 1007978 | Unchanged |
| כרמיאל | — | **1008012** | Added |

Re-run snapshot (owner machine with credentials):

```bash
cd web
npx tsx scripts/run-dataforseo-audit-live.mts   # locations step only is free
# or: node scripts/persist-dataforseo-audit-result.mjs path/to/result.json
```

### `gl` on `check_url`

Live SOV tasks (Ramat Gan **1008004**, Israel **2376**): **`gl=IL`** on all five `check_url` values. Historic production trace with **`gl=IE`** likely tied to **stale/wrong `location_code`** or older provider URL template — not reproduced after code sync.

### `se_domain`

| Scenario | Requested | Returned | Rank | Notes |
|----------|-----------|----------|------|-------|
| auto (default) | — | `google.com` | 13 (mobile) | `check_url` still `gl=IL` |
| explicit | `google.co.il` | `google.co.il` | 13 | Same URL as auto; AI overview **not shown** in this task |

**Merged default:** leave **`se_domain` unset** (DataForSEO auto); explicit `google.co.il` did not improve rank in the SOV matrix.

### Silent fallback

| Path | Behavior | Risk |
|------|----------|------|
| Step 2 custom settlement unknown | `blocked: true` | Lower after curated sync |
| Settlement not in list (e.g. small locality) | May fall back to country | Surface unsupported settlement in UI |
| Invalid picker tampering | Country fallback | Rare |

---

## 2. Organic SERP (live SOV matrix)

Keyword: `עיסוי ראש עם מים` · Domain: `sov-spa.co.il`

| Scenario | Poisoned | Device | Rank | Matched URL | Depth | from_web | Row state |
|----------|----------|--------|------|-------------|-------|----------|-----------|
| mobile_ramat_gan_poisoned | on | mobile | 13 | `/blog/head-massage-vs-japanese-head-spa/` | 20 | 20/20 | found |
| mobile_ramat_gan_no_poisoned | off | mobile | — | — | 19 | 0/19 | not_found |
| desktop_ramat_gan | on | desktop | 19 | `/` | 20 | 20/20 | found |
| mobile_israel | on | mobile | 17 | `/` | 20 | 20/20 | found |
| mobile_ramat_gan_google_co_il | on | mobile | 13 | `/blog/...` | 20 | 20/20 | found |

**Interpretation:**

- **Owner decision (merge):** keep **`DATAFORSEO_RESOLVE_POISONED_RESULTS=true`** in production. Audit matrix shows poisoned-off can mark the site **not found** while poisoned-on finds rank 13 — product copy must not treat `from_web` as a customer metric.
- Desktop vs mobile and city vs country change **rank and landing URL** (blog vs homepage) — expected; report per phrase/location/device.
- Do **not** expose `from_web` ratios to customers.

Code-path fixes (depth 0 on empty, partial errors) remain in this branch — see section 2 of prior static review in git history.

---

## 3. Google AI Overviews (live)

| Scenario | AI status | Citation |
|----------|-----------|----------|
| mobile_ramat_gan_poisoned | `shown_site_cited` | blog URL |
| mobile_ramat_gan_no_poisoned | `not_shown` | — |
| desktop_ramat_gan | `not_shown` | — |
| mobile_israel | `shown_site_cited` | blog URL |
| mobile_ramat_gan_google_co_il | `not_shown` | — |

Async parsing fix validated: cited references detected when overview is shown. AI visibility varies by scenario (device / domain / poisoned SERP shape).

---

## 4. Execution method (Preview, credentials on Vercel)

1. `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` used **only inside Preview serverless** (never in client, logs, or CLI pull).
2. Orchestration: local `vercel curl` + Bearer gate (`DATAFORSEO_AUDIT_SECRET`) — **gate and route removed post-audit**; results persisted to `migration-audit/`.
3. Constraints honored: single pass per scenario, **no retries**, spend **$0.028**, no backlinks/ads/quota/production changes.

For future audits without restoring a Preview route: `npx tsx scripts/run-dataforseo-audit-live.mts` on a machine that can load credentials via env (owner-only).

---

## 5. Recommended defaults (all businesses)

| Setting | Recommendation |
|---------|----------------|
| `location_code` | From synced `GET /locations/il`; **2376** only for explicit countrywide |
| `se_domain` | **Auto** (omit); no rank benefit from explicit `google.co.il` in SOV test |
| `resolve_goto_urls` | **On** (production parser) |
| `resolve_poisoned_results` | **Production stays `true`** (owner); audit matrix shows SERP differs when off — monitor customer copy |
| `load_async_ai_overview` | **On** when AI section is shown |
| `depth` | Request **20**; display **actual** organic count |
| Curated cities | Keep **`dataforseo-locations-il.json`** in sync; include **Karmiel** and wave-1 cities |

---

## 6. Regression tests

```bash
cd web
npx tsx --test "src/lib/search-visibility/**/*.test.ts" "src/lib/business-visibility/**/*.test.ts"
```

---

## 7. Open items (post-audit)

| Item | Status |
|------|--------|
| Poisoned-on organic vs manual Google search | **Open** — provider/`from_web` behavior; not a parser bug |
| Customer default for `DATAFORSEO_SE_DOMAIN` | **Product** — optional `google.co.il` |
| Redeploy production with new city codes | **Out of scope for PR #52** — separate release after approval |
| Remove Preview env `DATAFORSEO_AUDIT_*` | **Done** — Vercel Preview secrets removed; route deleted in branch |

---

## Out of scope (unchanged)

Backlinks live, quota changes, Google Ads, production merge.