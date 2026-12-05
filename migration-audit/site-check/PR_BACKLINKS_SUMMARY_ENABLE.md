# PR: Enable DataForSEO Backlinks Summary (no budget / no PR #55)

## Decision

- **Do not merge PR #55** — no site-wide report cap, no daily spend ceiling in code, no Supabase budget store.
- **Per-browser visibility quotas** unchanged (`SEARCH_VISIBILITY_*` signed cookies).
- **Backlinks Summary only** — rank 0–100, inbound links, referring domains; **24h cache per domain**; **no** full backlinks list unless `BUSINESS_VISIBILITY_BACKLINKS_SAMPLES=true`.
- Provider spend managed off-platform by owner.

## Code changes

| File | Change |
|------|--------|
| `web/src/lib/business-visibility/domain-authority.ts` | `backlinksSummaryEnabled()` — on when `DATAFORSEO_*` set; `BUSINESS_VISIBILITY_BACKLINKS=off` disables. Summary fetch no longer gated on `=live`. Samples remain opt-in. |
| `web/src/lib/business-visibility/domain-authority-enable.test.ts` | Unit tests for enable flag. |
| `web/.env.example` | Document summary default + `off` / samples flags. |

Existing dedup: `withDomainAuthorityCache` + `unstable_cache` (`bv-da-v2`, 86_400s).

**Resilience:** Backlinks API timeout/failure never rejects the visibility suite — friendly “metrics unavailable right now” note; other report sections unchanged.

## UI / email parity

- Site report (`BusinessVisibilityResults`): domain rank, inbound links, referring domains (core metrics).
- Email (`report-email-template.ts`): same three metrics from `report-email-snapshot` snapshot.
- Extended metrics (dofollow, spam, samples) only when `BUSINESS_VISIBILITY_BACKLINKS_SAMPLES=true`.

## Test plan

- [x] `npx tsx --test src/lib/business-visibility/domain-authority*.test.ts`
- [x] `npm run build` (web)
- [ ] Production: confirm `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` on Vercel; run one live business visibility report and compare site vs email for the three summary fields.

## PR #55

Closed without merge — budget protection scope withdrawn.