# PR #48 — AI visibility reliability (final review round)

**Branch:** `feat/ai-visibility-reliability`  
**Do not merge** until owner approval. **`BUSINESS_VISIBILITY_BACKLINKS=live` off in Production.**

## Changes (since SHA `5143072`)

| # | Item | Implementation |
|---|------|----------------|
| 1 | Domain authority cache | **Success-only**: Next.js `unstable_cache` → Vercel **Data Cache** (24h) + in-flight dedup; **failures not cached**. `DOMAIN_AUTHORITY_CACHE=memory` = per-instance only (documented). |
| 2 | Nofollow metrics | `nofollow` = backlink count from summary only; `referring_domains_nofollow` → **“דומיינים עם קישור Nofollow אחד לפחות”** / EN equivalent (DataForSEO meaning). |
| 3 | Backlink samples | Optional live `backlinks/backlinks/live` (5 rows, `url_from`, `url_to`, `dofollow`); mock samples in demo; UI + email list. Extra ~$0.02/domain when live (`BUSINESS_VISIBILITY_BACKLINKS_SAMPLES=false` to skip). |
| 4 | External presence | **Verified** only when **name + (domain in URL or offering match)** — name + city insufficient. |
| 5 | AI verified metric | **`webSearchCompleted === true` only** for web-search questions; otherwise excluded from score/summary/recommendations. |
| 6 | Visual QA (mock) | Fixture at `/[locale]/visibility-mock-report` (site-check layout + `globals.css`); `QA_VISIBILITY_FIXTURE_PAGE=true` + `node web/scripts/qa-pr48-visibility-visual.mjs` → `migration-audit/site-check/qa-pr48/`. |
| 7 | Email §5 parity | Domain authority nested under **“נוכחות העסק ברשת וסמכות האתר”** (same as on-site §5); mock backlink rows labeled **דמו — לא מאומת**. |

## Commands

```bash
cd web
npx tsx --test "src/lib/business-visibility/**/*.test.ts"
npm run build
# QA screenshots (mock, no paid APIs):
# Terminal 1: QA_VISIBILITY_FIXTURE_PAGE=true npx next start -p 3097
# Terminal 2: QA_BASE_URL=http://localhost:3097 node scripts/qa-pr48-visibility-visual.mjs
```

## Cost estimate — one full visibility report

| Step | Provider | Typical USD | When charged |
|------|-----------|-------------|--------------|
| Site scan | (existing) | $0 | unchanged |
| Google organic (3 phrases, mobile) | DataForSEO SERP | ~$0.03–0.06 | always (unless `SEARCH_VISIBILITY_PROVIDER=mock`) |
| Public profile search (2 queries) | DataForSEO SERP | ~$0.02–0.04 | only if credentials set (else site links only) |
| OpenAI (4 questions + web search) | OpenAI | ~$0.05–0.18 | unless `BUSINESS_VISIBILITY_AI=mock` |
| Backlinks **summary** | DataForSEO | ~$0.02 | only `BUSINESS_VISIBILITY_BACKLINKS=live` |
| Backlinks **sample (5)** | DataForSEO | ~$0.02 | live + default samples on |
| **Total (all live)** | | **~$0.14–0.32** | owner approval for backlinks + OpenAI |
| **Total (mock QA)** | | **$0** | demo / fixture / CI |

Cached successful backlink bundle: **one paid backlink bundle per domain / 24h** (Data Cache on Vercel).

## QA artifacts

- Screenshots: `migration-audit/site-check/qa-pr48/report-{he,en}-{desktop,mobile}.png`
- Email: `email-{he,en}-{desktop,mobile}.png` + `email-{he,en}.html`
- `summary.json` — run metadata

## Production gates

- [ ] Review PR diff
- [ ] 71/71 `business-visibility` tests + green build
- [ ] Review QA screenshots
- [ ] Explicit approval before `BUSINESS_VISIBILITY_BACKLINKS=live`
- [ ] No merge until sign-off