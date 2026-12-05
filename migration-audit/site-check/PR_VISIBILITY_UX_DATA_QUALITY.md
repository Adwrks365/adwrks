# PR — Visibility Report: Final UX & Data Quality

## Scope

- Customer-friendly Hebrew/English copy for OpenAI verdicts (mention / list / recommend / site as source).
- Clean AI evidence excerpts (no raw Markdown/URLs); UI + email parity.
- Presence merge: dual evidence (site link + public search), stricter match rules, platform icons.
- Domain authority: Backlinks **summary** only (rank, inbound links, referring domains); 24h cache per domain; `BUSINESS_VISIBILITY_BACKLINKS=live` still off by default in production.
- Recommendations: real page titles or «לעמוד שדורג בגוגל».

**Untouched:** organic SERP, location codes, poisoned correction, OpenAI/Google Ads config.

## QA (mock)

```bash
cd web && npx tsx --test "src/lib/business-visibility/**/*.test.ts"
```

Screenshots: reuse `migration-audit/site-check/qa-visibility-presence/` after local mock report (`build-visibility-qa-report.ts`).

## Backlinks cost note

`DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD` in `domain-authority.ts` — confirm against DataForSEO dashboard before enabling live mode.