# PR #37 — Content quality cleanup — production release report

| Field | Value |
|--------|--------|
| **PR** | https://github.com/Adwrks365/adwrks/pull/37 (merged) |
| **Merge SHA** | `fce5ec74cfacb606ed3f8e53881abae0884d8573` |
| **Branch (pre-merge)** | `feat/location-content-quality-cleanup` |
| **Production** | https://adwrks.co.il |
| **GitHub commit status** | `success` |
| **Vercel CI (pre-merge)** | Success |
| **Released** | 2026-12-02 (UTC) |

---

## 1. Scope reviewed

| Bucket | Count | Method |
|--------|------:|--------|
| Location array (cities + regions + hubs) | **52** | Source audit + rendered HTML (`qa-rendered-location-copy`) + Playwright SEO (`qa-nationwide-seo-all`) |
| Public sample (home, service hub, core services HE/EN) | **8** | `qa-public-copy-leaks` on production |
| Sections covered (locations) | Hero, services intro, business types, FAQ, contact, final CTA, shared pilot shell, metadata/JSON-LD via SEO script, nearby intros (registry), region city links |

**Semantic review:** Wave 2 regions (primary incident), Jerusalem area HE/EN, wave 2 FAQ/business modules, point fixes wave 1/3 FAQ, hub FAQ line, legacy mirrors in `copy-he-extra` / nearby titles.

---

## 2. Pages where issues were found (all fixed)

| Entity | Locales | Issue |
|--------|---------|--------|
| `jerusalem-area` | HE, EN | Internal SEO/IA in hero, services, `localNationwide`, FAQ |
| `north`, `krayot`, `sharon`, `center`, `south` | HE, EN | Region intros / FAQ explaining pages vs duplication / future towns |
| `jerusalem` (city) | HE, EN | Copy referencing region vs city page strategy |
| `karmiel`, `netanya` | HE | FAQ with dedicated-page / SEO framing |
| Wave 3 cities | EN | FAQ city vs region search-intent wording |
| Hub | HE | FAQ referencing per-region “pages” rollout |
| `north` | EN (post-audit) | “without creating pages for towns not on the site” |
| Legacy nearby / hub strings | HE | Internal “עמוד ייעודי / עמודים” in non-pilot registry copy (preventive) |

**No issues** in homepage / service hub / SEO / Google Ads / website-building HTML (production sample).

---

## 3. Representative before → after (customer-visible)

### Jerusalem area HE (critical)

| Location | Before (production) | After (approved live) |
|----------|---------------------|------------------------|
| Hero lead | …**בלי לשכפל את עמוד העיר ירושלים**… | **ADWRKS 365 מעניקה שירותי שיווק דיגיטלי לעסקים בירושלים והסביבה, באמצעות פרסום ממומן, קידום אורגני, שיווק ברשתות החברתיות ובניית אתרים. אנו מתאימים את הפעילות השיווקית לקהל היעד, לאזורי השירות ולתקציב העסק, עם ליווי אישי ומקצועי.** |
| Services intro | …**תמיכה עתידית מתוכננת ליישובים שעדיין ללא עמוד**… | **בין אם העסק שלכם פועל בירושלים או מספק שירותים ביישובים נוספים באזור, אנו בונים עבורכם פתרונות שיווק ממוקדים שנועדו להגדיל את החשיפה, להגיע ללקוחות רלוונטיים ולייצר הזדמנויות עסקיות חדשות.** |

### Wave 2 regions (pattern)

| Before (examples) | After (pattern) |
|-------------------|-----------------|
| «עמוד אזור מול עמוד עיר», «מניעת כפילות», «יישובים ללא עמוד» | Service value, geo targeting, budgets, measurement |
| EN: «unpublished», «duplicate content», «different search intent» in FAQ | Business-focused FAQ (budget, channels, service area) |

### North EN (final pre-merge fix)

| Before | After |
|--------|-------|
| …without creating pages for towns not on the site. | Campaigns can reference Haifa, Karmiel, Akko, and Afula when those towns are in your service area — with messages and budgets matched to each audience. |

Full line-level diff: `git diff ad6ecae..fce5ec7 -- web/src/lib/pages/locations/`

---

## 4. Fix volume

| | Approx. |
|---|--------:|
| Hebrew copy edits (pilot + registry) | ~45% of location string changes |
| English copy edits | ~55% |
| Files (content + QA only) | 19 |
| Net content lines | ~88 removed/replaced customer-facing strings; + QA scripts |

---

## 5. Pre-merge QA (branch `fa2e10c`, localhost:3010 build)

| Check | Result |
|--------|--------|
| `npm run build` | Pass |
| `npm run qa-location-copy-leaks` | **0 hits** |
| `npm run qa-location-rendered-copy` (`QA_RENDERED_HTML=1`) | **52 URLs, 0 banned, 0 non-200** |
| `qa-nationwide-seo-all.mjs` | **52/52 pass** |
| `qa-public-copy-leaks.mjs` | **8/8 pass** |
| `qa-location-service-hero-regression.mjs` | Pass (no location hero on services) |
| PR mergeable / Vercel preview | OK |

---

## 6. Post-production QA (adwrks.co.il)

| Check | Result |
|--------|--------|
| `npm run qa-location-copy-leaks` | **0 hits** |
| `npm run qa-location-rendered-copy` with `QA_FAIL_ON_LIVE=1` | **52 URLs, renderedBanned: 0, httpNot200: 0** |
| Jerusalem HE banned strings (בלי לשכפל, תמיכה עתידית, שטרם הוקמו, תכנון פנימי) | **Absent** on live HTML |
| Approved Jerusalem hero substring | **Present** on live |
| `qa-nationwide-seo-all.mjs` (production) | **52/52 pass** |
| `qa-public-copy-leaks.mjs` (production) | **8/8 pass** |

Artifacts: `migration-audit/content-quality-qa/rendered-all-locations.json`, `migration-audit/nationwide-seo-qa/report.json`

---

## 7. Open issues

None blocking. Legacy `copy-he` / `location-nearby-2026` still use the word «עמוד» in some **city nearby** intros (navigation help for customers); not flagged by leak audit (not rollout/SEO internal language). Optional future polish only.

---

## 8. Reindex / refresh recommendations

Submit or refresh in Search Console (URLs unchanged; body copy changed materially):

- **All 6 region pages** HE + EN (especially **Jerusalem area**)
- **Hub** HE + EN (`/אזורי-פעילות/`, `/en/service-areas/`)
- Wave 1 cities if FAQ/local paragraph touched: `karmiel`, `netanya`, `jerusalem`
- No URL or canonical changes — prioritise regions + Jerusalem area

---

## 9. Automation added

- `npm run qa-location-copy-leaks` — source strings (pilot + hub)
- `npm run qa-location-rendered-copy` — all 52 location URLs; use `QA_FAIL_ON_LIVE=1` after deploy
- `npx tsx scripts/qa-public-copy-leaks.mjs` — sample global pages

Prior audit: `migration-audit/LOCATION_CONTENT_QUALITY_CLEANUP_REPORT.md`