# PR — Visibility site-check production fixes (SOV SPA pilot)

**Branch:** `feat/visibility-sov-production-fixes`  
**Do not merge** without owner approval. No paid providers, no quota/email/lead/organic/DA logic changes.

## Summary

- **Step 2 copy (HE/EN):** New lead text + discovery phrase hint; metric labels and scope note aligned with sampled-page reality.
- **Business name:** Cross-check schema, OG, logo alt, about/contact titles; service/SEO headlines (incl. spa + city) are not used as the brand.
- **Service area:** `addressLocality`, contact/footer text, structured `areaServed`; default IL search picker from identified city (still separate from target country).
- **Discovery phrases:** Core-service variations (not three unrelated services); metro phrase for Gush Dan when visit-in-person; nationwide businesses omit city SEO landing noise.
- **Business scope:** Generic model (local / services / store / SaaS); physical location vs audience regions; city SEO grids do not imply single-city agencies; editable business type in step 2.
- **Offerings:** Structured data + service page headings (not menu-only); filters for nav noise, emojis, generic sections.
- **Regression:** HTML fixtures — SOV, Express Hovalot, ADWRKS, store, local clinic, SaaS (`business-scope.test.ts`) + 93 unit tests.

## Tests & build

```bash
cd web
npx tsx --test "src/lib/business-visibility/**/*.test.ts" "src/lib/site-check/build-visibility-phrases.test.ts" "src/lib/site-check/profile-phrase-regression.test.ts"
npm run build
```

## QA screenshots (mock)

```bash
# Terminal 1
SITE_CHECK_DEMO_SCENARIO=sov_spa SITE_CHECK_USAGE_SECRET=local-qa npx next start -p 3100
# Terminal 2
QA_BASE_URL=http://localhost:3100 node scripts/qa-site-check-step2-visual.mjs
```

Output: `migration-audit/site-check/qa-visibility-step2/` (HE/EN, step-2 confirm + site health strip, desktop/mobile).