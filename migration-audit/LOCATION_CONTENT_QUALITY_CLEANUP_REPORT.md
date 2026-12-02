# ADWRKS 365 — Location content quality cleanup (pre-merge)

| Field | Value |
|--------|--------|
| **Branch** | `feat/location-content-quality-cleanup` |
| **Base** | `main` @ `ad6ecae` |
| **Scope** | 52 location pages (pilot) + hub copy + legacy `copy-he` mirrors; **no merge/deploy** without owner approval |
| **Commit SHA** | _(filled after push)_ |
| **PR** | _(filled after `gh pr create`)_ |
| **Vercel preview** | _(after PR CI)_ |

---

## Executive summary

Production Jerusalem area (HE) exposed internal SEO/rollout instructions in hero, services, FAQ, and region intros. Root cause was Wave 2 region pilot copy modules. All **50 pilot entities × 2 locales** were reviewed at source (`getLocationPilotPageContent`); internal phrases removed or rewritten. Owner-approved Jerusalem HE hero + services intros applied verbatim. Automated guardrails added (`audit-internal-copy-leaks.mjs`, `qa-rendered-location-copy.mjs`).

**Prod today (2026-12-02):** live Jerusalem HTML still shows old strings — expected until this PR merges. Source audit: **0 hits**.

---

## Pages checked

| Bucket | Count | Method |
|--------|------:|--------|
| City pages HE | 19 | Pilot modules wave1/3 + tel-aviv |
| City pages EN | 19 | Pilot EN modules |
| Region pages HE | 6 | `location-pilot-wave2-he.ts` |
| Region pages EN | 6 | `location-pilot-wave2-en.ts` |
| Hub HE + EN | 2 | `HUB_HE` / `HUB_EN` in audit script |
| **Total location array** | **52** | String flatten + banned-regex scan |

**Broader site:** Grep across `web/src` for rollout phrases (excluding dev comments in `location-pilot-gate.ts`) — **no customer strings** beyond `locations/` tree addressed in this PR.

---

## Pages with issues (all fixed in source)

| Page / entity | Locale | Issue type | Source file(s) |
|---------------|--------|------------|----------------|
| `jerusalem-area` | HE, EN | Hero/services: duplicate-page & future-page language | `wave2-he.ts`, `wave2-en.ts`, `copy-he-extra.ts` |
| `north`, `krayot`, `sharon`, `center`, `south` | HE, EN | Region intros, FAQ, business blurbs | `wave2-*`, `wave2-faq-*`, `wave2-business-*` |
| `jerusalem` (city) | HE, EN | Local paragraph referencing region vs city pages | `wave1-he.ts`, `wave1-en.ts` |
| `karmiel`, `netanya` | HE | FAQ internal page strategy | `wave1-faq-he.ts` |
| Several cities | EN | FAQ city vs region wording | `wave3-faq-en.ts` |
| Hub | HE | FAQ mentioned per-region “pages” rollout | `copy-he.ts` |
| Legacy registry copy | HE | FAQ / nearby intros (non-pilot fallback) | `copy-he.ts`, `location-nearby-2026.ts` |

---

## Jerusalem area — before / after (HE, customer-visible)

**Hero lead**

| | Text |
|---|------|
| **Before (prod)** | …בלי לשכפל את עמוד העיר ירושלים… (internal SEO note embedded in lead) |
| **After (approved)** | ADWRKS 365 מעניקה שירותי שיווק דיגיטלי לעסקים בירושלים והסביבה, באמצעות פרסום ממומן, קידום אורגני, שיווק ברשתות החברתיות ובניית אתרים. אנו מתאימים את הפעילות השיווקית לקהל היעד, לאזורי השירות ולתקציב העסק, עם ליווי אישי ומקצועי. |

**Services intro**

| | Text |
|---|------|
| **Before (prod)** | …תמיכה עתידית מתוכננת ליישובים שעדיין ללא עמוד… |
| **After (approved)** | בין אם העסק שלכם פועל בירושלים או מספק שירותים ביישובים נוספים באזור, אנו בונים עבורכם פתרונות שיווק ממוקדים שנועדו להגדיל את החשיפה, להגיע ללקוחות רלוונטיים ולייצר הזדמנויות עסקיות חדשות. |

**URL:** https://adwrks.co.il/סוכנות-שיווק-דיגיטלי-באזור-ירושלים/

---

## Fix volume (approx.)

| | Count |
|---|------:|
| Files touched (content + QA) | 17 |
| Pilot string edits (net diff) | ~170 lines across 14 location modules |
| Hebrew-focused rewrites | ~60% of edits (regions + FAQ) |
| English parallels | ~40% |
| New QA scripts | 2 |

---

## Root cause

1. **Primary:** Wave 2 region pilot authoring (`location-pilot-wave2-he.ts` / `-en.ts`) inlined rollout rules (“no duplicate city page”, “settlements without pages”) into hero, `localNationwide`, `regionCitiesIntro`, and services.
2. **Secondary:** `wave2-faq-*` explained IA/SEO instead of customer value.
3. **Tertiary:** Legacy `copy-he-extra` jerusalem-area and hub/nearby strings in `copy-he.ts` / `location-nearby-2026.ts` (registry fallback / hub).

**Not the cause:** SEO QA scripts (technical metadata only); no shared React component injecting dev comments.

---

## QA after fix

| Check | Result |
|--------|--------|
| `npm run qa-location-copy-leaks` | **0 hits** (pilot + hub) |
| `npm run qa-location-rendered-copy` | **sourceFailures: 0**; `liveProdHints: 4` on prod Jerusalem until deploy |
| `npm run build` | **Pass** |
| Technical EN SEO audit (prebuild) | **Pass** |

**New npm scripts:** `qa-location-copy-leaks`, `qa-location-rendered-copy`

**Note:** Rendered HTML QA on production will fail until merge (`QA_FAIL_ON_LIVE=1` optional). Branch gate is **source = 0**.

---

## Confirmation

- No remaining matches in pilot bundles for banned internal Hebrew/English patterns in `audit-internal-copy-leaks.mjs`.
- Jerusalem owner-spec strings verified in `location-pilot-wave2-he.ts`.
- URLs, H1, metadata structure, geography, and layout **unchanged** (copy-only diff).

---

## Owner actions

1. Review PR + Vercel preview (spot-check Jerusalem HE/EN + 1 region + 1 city per wave).
2. Approve merge; then re-run `QA_FAIL_ON_LIVE=1 npm run qa-location-rendered-copy` on production.