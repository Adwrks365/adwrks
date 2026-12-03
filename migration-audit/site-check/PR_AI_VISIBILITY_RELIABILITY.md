# PR — AI visibility reliability & web presence (mock QA)

## Before (issues found in code review / SOV SPA live QA)

- Discovery AI questions used generic templates (`חברות X מומלצות`) instead of user-approved Google phrases.
- Domain slug tokens (`spa` from `sov-spa.co.il`) could filter legitimate customer phrases.
- Brand recognition could be marked accurate when only the business name echoed, without web search or fact alignment to site offerings.
- No separation between **mention**, **recommendation**, and **official site citation** in UI.
- Public presence limited to social + a few platforms; domain authority not surfaced separately from site health / Google visibility.

## After (this PR)

| Area | Change |
|------|--------|
| `build-ai-queries.ts` | Discovery from **user phrases** first; natural fallbacks; richer brand question (offerings + area). |
| `brand-identity.ts` / `mention-aliases.ts` | Weak domain tokens excluded from discovery leak checks; `S.O.V` normalization. |
| `ai-answer-classify.ts` / `run-model-answer.ts` | Web search on all AI questions; verdict reason; recommendation flag; brand facts vs profile. |
| `summarize.ts` | Brand summary requires web search + site citation; `accurateDescription` tied to profile alignment. |
| `run-suite.ts` | Passes `googleQueries` + profile into AI runner; mock public presence + mock/unavailable backlinks. |
| `domain-authority.ts` | Optional DataForSEO Backlinks (`BUSINESS_VISIBILITY_BACKLINKS=live`); no fabricated zeros. |
| Report §5 | Title: **נוכחות העסק ברשת וסמכות האתר**; shows domain authority note when available. |
| UI | Per-question: mention / recommended / cited, verdict reason, web-search indicator. |

## Mock QA (no paid API, no email/lead)

```bash
cd web
npx tsx --test src/lib/business-visibility/build-ai-queries.test.ts
npx tsx --test src/lib/business-visibility/mention-aliases.test.ts
npx tsx --test src/lib/business-visibility/brand-identity.test.ts
npx tsx --test src/lib/business-visibility/ai-answer-classify.test.ts
npx tsx --test src/lib/business-visibility/business-visibility-regression.test.ts
```

Set for full report demo without OpenAI charges:

- `SEARCH_VISIBILITY_PROVIDER=mock` (Google organic mock — existing)
- `BUSINESS_VISIBILITY_AI=mock` + `BUSINESS_VISIBILITY_DEMO_SCENARIO=…` (existing)

Backlinks live (optional, **not run in CI**): `BUSINESS_VISIBILITY_BACKLINKS=live` + DataForSEO credentials.

## Cost estimate (backlinks add-on)

- DataForSEO Backlinks **summary/live**: ~$0.02 per domain per report (verify against current DataForSEO pricing before enabling in Production).
- Recommend **domain-level cache** (24h TTL) before enabling in Production — not implemented in this PR; documented for follow-up.

## Production gates (owner)

- [ ] Review PR diff
- [ ] Approve mock regression output
- [ ] Decide on `BUSINESS_VISIBILITY_BACKLINKS=live` vs mock-only
- [ ] Live acceptance on one site after merge (owner; not agent)