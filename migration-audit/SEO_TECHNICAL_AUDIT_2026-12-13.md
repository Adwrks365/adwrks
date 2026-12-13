# Technical SEO Audit — 13 December 2026

**Production:** https://adwrks.co.il  
**Branch / PR:** `cursor/seo-technical-audit-2026-12-13-19e7` · [#90](https://github.com/Adwrks365/adwrks/pull/90)  
**Sources:** Ubersuggest Site Audit PDF (13.12.2026), Ubersuggest CSV export (ZIP 13.12.2026), production HTTP/crawl (`post-migration-verify.mjs`), codebase review.

---

## 1. Executive summary

| Ubersuggest (13.12.2026) | Count | Disposition |
|--------------------------|------:|-------------|
| Warnings reviewed (total) | **24** | All cross-checked |
| Broken-link rows | 3 | **3 unique dead targets** — links fixed at source + 308 where needed |
| HTTP 4XX rows | 3 | Same three targets (404) |
| URL format warnings | 16 | **Unchanged** (valid HE URLs + `/google-ads/`) |
| Short titles | 2 | **Unchanged** |
| Blocked pages (aggregate) | 8 | **Not** itemized in export — classified by pattern only, not per-URL verified |

**Beyond Ubersuggest export:** Production crawl found **500** on `/en/digital-marketing/page/7/` (phantom pagination page) — **fixed** by aligning routable index with `HIDDEN_FROM_LISTINGS` listing logic (298 paths; page 7 → **404**, not 500).

**Shipped in PR #90:** Calculator pricing links → canonical HE/EN pricing pages; post 22841 typo `href` corrected; middleware legacy 308s for dead pricing URLs + typo slug; regression test `routable-path-index-listings.test.ts`. **No** title/meta changes on PR #22 / #78 service pages; **no** hreflang/canonical changes on live templates beyond correct self-canonical on existing pages.

---

## 2. Scope & constraints

- Technical SEO only (links, HTTP, index/middleware, integrity).
- Cross-check every Ubersuggest row against production + repo before change.
- Prefer canonical internal URLs over new redirects; 308s added only for verified dead URLs still linked or typo slugs.
- Ranking preservation over Ubersuggest score.

---

## 3. Methodology

| Step | Tool / artifact |
|------|------------------|
| Ubersuggest URL lists | `/cursor/stores/self/uploads/ubersuggest site audit adwrks.co.il (3).zip` → `migration-audit/ubersuggest-2026-12-13/*.csv` |
| PDF summary | `/cursor/stores/self/uploads/ubersuggest site audit adwrks.co.il (1).pdf` (counts only; no per-URL table) |
| Full path crawl | `node web/scripts/post-migration-verify.mjs` → `migration-audit/post-migration-verify-2026-12-13*.json` |
| Seed link scan | `node web/scripts/seo-link-audit.mjs` |
| Local QA | `npm run build`, `npm run start` — redirects, 404, calculator links |

---

## 4. Broken links (Ubersuggest ×3)

| # | Source page | Anchor | Broken target | Status (prod pre-fix) | Cause | Action | Status |
|---|-------------|--------|---------------|------------------------|-------|--------|--------|
| 1 | `/כלי-בדיקה/מחשבון-עלות-בניית-אתר/` | מחירון שיווק דיגיטלי | `/pricing-digital-marketing/` | 404 | Stale path in `wave1-tool-copies.ts` | → `/מחירון-שיווק-דיגיטלי/` | **Fixed** |
| 2 | `/en/tools/website-cost-calculator/` | Pricing | `/en/pricing-digital-marketing/` | 404 | Same | → `/en/digital-marketing-pricing/` | **Fixed** |
| 3 | `/קידום-אתרים-ברוסית/` | שיווק לקהל דובר רוסית | `/שיווק-מקצויי-לקהל-דובר-רוסית/` (typo) | 404 | WP HTML in `posts.json` post 22841 | Correct href + 308 typo→canonical | **Fixed** |

**Certainty:** High (CSV + HTML grep + live render).  
**Severity:** Medium (UX + crawl budget).

---

## 5. HTTP 4XX (Ubersuggest ×3)

| URL | Code (prod pre-fix) | In sitemap? | Inbound (internal) | Classification | Action | Status |
|-----|---------------------|-------------|----------------------|----------------|--------|--------|
| `/pricing-digital-marketing/` | 404 | No | Calculator tools | Phantom URL | 308 → `/מחירון-שיווק-דיגיטלי/` + link fix | **Fixed** (post-deploy) |
| `/en/pricing-digital-marketing/` | 404 | No | EN calculator | Phantom URL | 308 → `/en/digital-marketing-pricing/` + link fix | **Fixed** (post-deploy) |
| `/שיווק-מקצויי-לקהל-דובר-רוסית/` | 404 | No | Post 22841 | Typo slug | 308 → `/שיווק-מקצועי-לקהל-דובר-רוסית/` | **Fixed** (post-deploy) |

**Additional (crawl, not in Ubersuggest CSV):**

| URL | Code (prod pre-fix) | Cause | Action | Status |
|-----|---------------------|-------|--------|--------|
| `/en/digital-marketing/page/7/` | **500** | Routable index listed page 7; `getPostsForCategory` lists 54 posts (hidden Carmiel post excluded) → only **6** pages valid; app hit inconsistent state | Remove from index (`generate-routable-path-index.mjs`) → **404** at edge | **Fixed** |

---

## 6. URL format warnings (Ubersuggest ×16)

**Source:** `seo_non_friendly_url.csv` (all `seo_friendly_url=False`).

| URL (decoded) | Warning reason (tool) | HTTP | Canonical self | Indexed (assumed) | Change needed? | SEO risk |
|---------------|----------------------|------|----------------|-------------------|----------------|----------|
| Hebrew tool/post slugs (15 rows) | Non-Latin characters / keyword heuristics | 200 | Yes | Yes (migrated WP) | **No** — valid HE URLs | **Low** (false positive for IL site) |
| `/google-ads/` | Keyword vs title heuristic | 200 | Yes | Yes | **No** — commercial slug by design (PR #22) | **Low** |

**Action:** Document only; no slug changes.

**Certainty:** High. **Severity:** Low.

---

## 7. Short titles (Ubersuggest ×2)

| URL | Title (rendered) | Len | Intent | Action | Status |
|-----|------------------|-----|--------|--------|--------|
| `/כוחם-של-ביקורות-והמלצות/` | כוחם של ביקורות והמלצות | 23 | Informational blog | No change (not service landing; avoid cosmetic SEO) | **No change** |
| `/en/blog/` | Blog \| Adwrks 365 | 17 | Archive index | No change (pagination/archive; tool threshold not ranking-critical) | **No change** |

---

## 8. Blocked & redirected pages

### 8.1 Redirected (Ubersuggest ×2; crawl ×4)

| Source | Code | Destination | Chain | Notes |
|--------|------|-------------|-------|-------|
| `/contact/` | 308 | `/contact-us/` | 1 | `next.config` — intentional |
| `/plans/` | 308 | `/hosting-plans/` | 1 | intentional |
| `/en/how-to-choose-digital-marketing-company/` | 308 | `/en/choosing-digital-marketing-agency/` | 1 | intentional |
| `/רימרקטינג-מה-זה-ואיך-ולמה/` | 308 | Percent-encoded canonical slug | 1 | slash/encoding normalize |

Internal links already use final URLs where checked (header/footer).

### 8.2 Blocked (Ubersuggest ×8; **no URL list in export**)

The ZIP/PDF report only states **8 blocked** pages without per-URL rows. We **do not** claim individual URL verification for those eight.

**Pattern-based expectations** (admin/API, mock report routes, preview `noindex`) are documented for context only — not audited as a numbered checklist.

---

## 9. Integrity checks

| Check | Result (13.12.2026) |
|-------|---------------------|
| `sitemap.xml` + `sitemap-he.xml` / `sitemap-en.xml` | 200; indices present |
| `robots.txt` | 200; allows public content |
| Canonical (spot) `/`, `/seo/`, `/en/` | Self-referencing — OK |
| hreflang HE ↔ EN (spot) | Present on homepage / paired routes — OK |
| Routable index vs runtime | **Fixed** — category pagination counts now exclude `HIDDEN_FROM_LISTINGS` |
| Internal 404 via seed crawl | **0** broken targets after link fixes (local prod) |

---

## 10. Fixes applied (code)

| File | Change |
|------|--------|
| `web/src/lib/tools/wave1-tool-copies.ts` | Pricing related-links → real HE/EN pricing URLs |
| `web/src/lib/tools/marketing-tool-copy.ts` | `localizeHref` map for pricing |
| `web/src/lib/routing/legacy-redirects.ts` | 308 targets for pricing + typo Russian slug |
| `web/src/data/content/posts.json` | Fix typo `href` in post 22841 |
| `web/scripts/add-russian-sector-articles.mjs` | Correct generator template link |
| `web/scripts/generate-routable-path-index.mjs` | Listing-aware pagination; **298** paths |
| `web/src/generated/routable-path-index.json` | Regenerated |

---

## 11. QA (post-fix; final pass on PR #90)

| Test | Result |
|------|--------|
| `npm run build` | Pass |
| `npx tsx --test src/lib/routing/routable-path-index-listings.test.ts` | Pass — index pagination synced with `getPostsForCategory` |
| `node scripts/seo-final-verify-pr90.mjs` | Pass — pagination, canonicals, redirects (local prod) |
| `/en/digital-marketing/page/7/` | **404** (not 500); absent from routable index + `urls.json` sitemap (max page **6**) |
| Page 6 EN archive | **200**; no `href` to page 7 |
| HE `/digital-marketing/page/7/` | **200** (unchanged; 56 listed posts) |
| Redirects (3) | Single **308** → **200**; canonical matches destination (encoding-normalized) |
| Internal `href` to EN page 7 | None in `web/src` (post-index fix) |

Production remains on pre-merge build until deploy; preview/local reflects PR behavior.

---

## 12. Counts

| Category | Count |
|----------|------:|
| Ubersuggest warnings reviewed | **24** |
| Unique 404 targets fixed (+ source links) | **3** |
| Extra production issue fixed (500 pagination) | **1** |
| URL format warnings (unchanged) | **16** |
| Short titles (unchanged) | **2** |
| Blocked URLs (export: count only, not verified individually) | **8** (aggregate) |
| Needs user input | **0** |

---

## 13. Merge readiness & references

- **Merge readiness:** Ready for review after CI green; **no production deploy** in this task.
- **Risk:** Low — link corrections, safe 308s for never-valid URLs, index sync.
- **Ubersuggest exports:** `migration-audit/ubersuggest-2026-12-13/`
- **Crawl JSON:** `migration-audit/post-migration-verify-2026-12-13.json`, `post-migration-verify-2026-12-13-after.json`
- **PDF:** `/cursor/stores/self/uploads/ubersuggest site audit adwrks.co.il (1).pdf`

---

## Per-finding log (quick index)

| ID | Source | Certainty | Severity | Action | Status |
|----|--------|-----------|----------|--------|--------|
| BL-1 | Ubersuggest CSV | High | Medium | Pricing link HE | Fixed |
| BL-2 | Ubersuggest CSV | High | Medium | Pricing link EN | Fixed |
| BL-3 | Ubersuggest CSV | High | Medium | Russian typo link | Fixed |
| 4XX-1..3 | Ubersuggest CSV | High | Medium | Legacy 308 + links | Fixed |
| 4XX-4 | Crawl | High | Medium | Index pagination | Fixed |
| URL-1..16 | Ubersuggest CSV | High | Low | No URL change | FP |
| TTL-1..2 | Ubersuggest CSV | High | Low | No title change | Deferred |
| RED-1..4 | Crawl | High | Low | Documented | OK |
| BLK-1..8 | Ubersuggest count | Medium | Low | Documented | OK |