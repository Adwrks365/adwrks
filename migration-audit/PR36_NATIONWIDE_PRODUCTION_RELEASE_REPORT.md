# PR #36 — Nationwide location rollout — Production release report

**Release date:** 2025-12-02  
**Merge commit:** `37873db7ff5a512640d362a6ed3348ead245e0e8`  
**PR:** https://github.com/Adwrks365/adwrks/pull/36 (merged)  
**Pre-merge review SHA:** `ef45649c0eef1912465e3310a2a8c37bb12238b5`  
**Production domain:** https://adwrks.co.il  

---

## Executive summary

| Item | Result |
|------|--------|
| Inventory | **52/52** URLs (26 HE + 26 EN) |
| Prod SEO automated QA | **52/52 pass** (`qa-nationwide-seo-all.mjs`) |
| EN Jerusalem area | **HTTP 200**, in `sitemap-en.xml`, hreflang pair OK |
| Nav Jerusalem HE | Region **«שיווק דיגיטלי באזור ירושלים»** + city **«ירושלים»** |
| Merge / deploy | **Done** — no force push |
| Lighthouse sample | PSI API **429** (rate limit) — not blocking |

---

## Merge & CI

- Vercel PR check: **SUCCESS** before merge.
- PR scope: location rollout only (no Business Visibility).
- Merge commit: `37873db7ff5a512640d362a6ed3348ead245e0e8`.

---

## Content audit

- `audit-pilot-content-full.mjs`: no city↔region hero conflation; hero/local pairs within thresholds after normalization.
- FAQ EN uses per-city strings in visible Q&A; high Jaccard on stripped FAQ templates is **diagnostic only**.
- **13** Wave 1–2 HE pages: content not rewritten in this release.

---

## Navigation & screenshots

Production captures (all five regions expanded):

- `migration-audit/nationwide-nav-screenshots/nav-he-desktop-all-regions-open.png`
- `migration-audit/nationwide-nav-screenshots/nav-he-mobile-all-regions-open.png`
- `migration-audit/nationwide-nav-screenshots/nav-en-desktop-all-regions-open.png`
- `migration-audit/nationwide-nav-screenshots/nav-en-mobile-all-regions-open.png`

Hub: `migration-audit/nationwide-hub-screenshots/` (HE/EN × desktop/mobile).

---

## URLs upgraded in PR #36 (39)

**Wave 3 — 12 new HE city pilots:** עכו, עפולה, חדרה, פתח תקווה, ראשון לציון, חולון, בת ים, כפר סבא, רעננה, באר שבע, אשדוד, אשקלון.

**Wave 4 — 25 EN pilots** (all EN city + region URLs on pilot template). Notable:  
`https://adwrks.co.il/en/digital-marketing-jerusalem-area/` (**formerly deferred**).

**Wave 5 — hubs:** nav/region label alignment on existing `/אזורי-פעילות/` and `/en/service-areas/`.

**Already on prod (13 HE):** Wave 1 cities + Wave 2 regions — unchanged copy; hreflang/nav/index benefits only.

---

## GSC indexing priority (manual)

1. EN + HE Jerusalem **area**  
2. 12 new HE cities (Wave 3)  
3. High-intent EN cities (Tel Aviv, Haifa, Jerusalem, North)  
4. Remaining EN pilots  
5. Hubs  

---

## Artifacts

| Path |
|------|
| `migration-audit/nationwide-seo-qa-prod/report.json` |
| `migration-audit/nationwide-content-audit/content-similarity-report.json` |
| `migration-audit/NATIONWIDE_LOCATION_ROLLOUT_FINAL_REPORT.md` |
| This report |

---

## Open items

- Full Lighthouse matrix: rerun PSI when quota allows.
- Form POST: UI-only in QA (no real leads).

**Production release: complete.**