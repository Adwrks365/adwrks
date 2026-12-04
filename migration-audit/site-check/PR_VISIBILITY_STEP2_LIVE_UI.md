# PR — Step 2 live inference + UI (post PR #49)

**Branch:** `feat/visibility-step2-live-inference-ui`  
**Do not merge** without owner approval. No quota, email, ranking, or paid provider changes.

## Summary

- **Live HTML alignment:** Agency nationwide scope (ADWRKS / Karmiel office), SOV offerings from page title + body headings (not nav-only), person-name / section noise filters.
- **Offerings:** `content-offerings.ts` — h2/h3 + lists from page HTML; home SEO title when H1 is brand; physical vs activity area in step 2.
- **Phrases:** No padding to three phrases; generic agency lines excluded from discovery phrases.
- **Step 2 UI:** Card sections (scan done, business, offerings, search location, phrases); removed duplicate recap list; IL search modes (local / country / other city with conditional fields).
- **Tests:** `LIVE_SITE_HTML=1` home-only; **`LIVE_SITE_E2E=1`** full `runSiteCheck` (same core as `POST /api/site-check/`).
- **API smoke:** `QA_BASE_URL=http://localhost:3101 SITE_CHECK_USAGE_SECRET=local-qa node scripts/site-check-api-e2e.mjs <url>`

## Tests

```bash
cd web
npx tsx --test "src/lib/business-visibility/**/*.test.ts" "src/lib/site-check/build-visibility-phrases.test.ts"
LIVE_SITE_HTML=1 npx tsx --test src/lib/business-visibility/live-site-inference.test.ts
npm run build
```

## QA screenshots

```bash
SITE_CHECK_USAGE_SECRET=local-qa npx next start -p 3100
QA_BASE_URL=http://localhost:3101 QA_SCAN_URLS=https://adwrks.co.il/,https://sov-spa.co.il/ QA_LOCALES=he node scripts/qa-site-check-step2-visual.mjs
```

Output: `migration-audit/site-check/qa-visibility-step2/` (cookies dismissed, `.site-check-step2-panel`).