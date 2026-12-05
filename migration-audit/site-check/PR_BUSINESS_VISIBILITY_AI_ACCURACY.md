# PR — Business Visibility: AI Accuracy & Report Quality

## Scope (generic, all business types)

| Area | Change |
|------|--------|
| Offerings | Evidence-based services/products only; filter marketing/experience headings (e.g. «הרווחה וחוויית הפינוק»); schema/service pages preferred |
| AI false positives | Word-boundary aliases; generic tokens (spa, seo, …) not brand; mention vs recommendation vs site citation; evidence snippet on positive hits |
| Geo OpenAI | `user_location` on web search; discovery without brand; brand question with place + domain; nationwide not pinned to address city; wrong-market → unverified |
| Online presence | Linked / verified search / external web mentions; search failure ≠ zero; `checkId` logs; section title «נוכחות העסק באינטרנט» |
| Opportunities | Up to 3 verified, actionable items; real page titles |
| Untouched | Organic SERP, DataForSEO codes, poisoned correction, quotas, backlinks, Google Ads |

## Regression tests (no paid APIs)

```bash
cd web && npx tsx --test "src/lib/business-visibility/**/*.test.ts"
```

Key fixture: SOV SPA competitor answer (Yam Spa, Head Spa Eilat) → **business not mentioned**.

Scenarios in suite: offerings noise, geo queries, profile merge, email/UI copy alignment (mock).

## QA visuals (mock report, HE/EN, mobile/desktop)

- `migration-audit/site-check/qa-visibility-presence/visibility-mock-he-report-desktop.png`
- `migration-audit/site-check/qa-visibility-presence/visibility-mock-he-report-mobile.png`
- `migration-audit/site-check/qa-visibility-presence/visibility-mock-en-report-desktop.png`
- `migration-audit/site-check/qa-visibility-presence/visibility-mock-en-report-mobile.png`

Regenerate mock QA payload: `cd web && npx tsx src/lib/business-visibility/build-visibility-qa-report.ts` (no live providers).

## Production follow-up (not in this PR)

- Re-run SOV SPA on Preview after deploy; confirm organic unchanged; confirm AI card shows no SOV false positive.
- Public profile search availability: inspect logs with `checkId` if section shows technical failure note.