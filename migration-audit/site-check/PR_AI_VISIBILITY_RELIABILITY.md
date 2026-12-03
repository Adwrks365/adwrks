# PR #48 — AI visibility reliability & web presence (review fixes)

**Branch:** `feat/ai-visibility-reliability`  
**Do not merge** until owner approves. **Backlinks live off in Production** (`BUSINESS_VISIBILITY_BACKLINKS` unset or not `live`).

## Review fixes (self-review blockers)

| Area | Fix |
|------|-----|
| DataForSEO Backlinks | Parse `tasks[0].result[0]`; `rank_scale: "one_hundred"`; API + task `status_code` 20000; spam / referring / backlinks from provider fields; dofollow/nofollow only when present; **24h domain cache** + inflight dedup (`domain-authority-cache.ts`) |
| External presence | Outbound site/social ≠ inbound backlink; skip own domain in SERP; match score (name/domain/area); dedupe by URL; merge by URL not platform |
| AI reliability | `webSearchUsed` from response `output` (`web_search_call`); no `**bold**` = recommend; negation window; recommend only when mentioned or site cited; stricter `brandFactsAlignWithProfile` |
| Display | Metric cards for rank / inbound links / referring domains / spam in §5; email snapshot + template section |
| QA | `domain-authority-parse.test.ts`, `domain-authority-cache.test.ts`, extended `ai-answer-classify.test.ts` |

## Mock QA (no paid API, no email/lead)

```bash
cd web
npx tsx --test "src/lib/business-visibility/**/*.test.ts"
npm run build
```

Env for full report without charges:

- `SEARCH_VISIBILITY_PROVIDER=mock`
- `BUSINESS_VISIBILITY_AI=mock` (+ optional `BUSINESS_VISIBILITY_DEMO_SCENARIO`)
- **Do not** set `BUSINESS_VISIBILITY_BACKLINKS=live` in QA unless owner approves paid check

## Cost / runtime estimate (full report)

| Step | Typical cost | Notes |
|------|----------------|-------|
| Google organic (DataForSEO) | existing site-check budget | unchanged |
| OpenAI (4 questions + web search) | ~$0.05–0.15 / report | model + search; use mock for QA |
| Backlinks summary (optional) | ~$0.02 / domain | only when `BUSINESS_VISIBILITY_BACKLINKS=live`; cached 24h per domain |
| **Wall time** | ~45–90s | parallel organic + AI + presence; backlinks when enabled |

## Production gates (owner)

- [ ] Review PR diff on GitHub
- [ ] Confirm mock tests + build green on latest SHA
- [ ] Explicit approval before `BUSINESS_VISIBILITY_BACKLINKS=live`
- [ ] Live acceptance one site (owner device; no agent paid runs)

## Before / after summary (original scope)

See git history on branch for: user-phrase AI discovery, mention vs recommend vs cite, §5 title **נוכחות העסק ברשת וסמכות האתר**, mock public presence, seven accordion sections unchanged.