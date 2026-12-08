# OpenAI visibility cost map (Phase A — code-only, no paid calls)

## Where it runs

| Item | Detail |
|---|---|
| Entry | `runBusinessVisibilitySuite` → `runModelAnswers` when `businessAiProviderMode() === "live"` |
| File | `web/src/lib/business-visibility/run-model-answer.ts` |
| API | OpenAI **Responses** `POST https://api.openai.com/v1/responses` |
| Default model | `OPENAI_VISIBILITY_MODEL` or **`gpt-4.1-mini`** |

## When live mode is on

`web/src/lib/business-visibility/ai-provider-mode.ts`:

- `BUSINESS_VISIBILITY_AI_PROVIDER=live`, or
- unset on Vercel production when `OPENAI_API_KEY` (or a Gemini key) exists — **only OpenAI is called** in `runModelAnswers` even if Gemini is configured.

Mock/demo is blocked in Vercel production (`visibilityDemoAllowed`).

## Calls per free visibility check

`buildAiQueries` produces a small fixed set (discovery + brand recognition). Typical count: **3–4 queries** per check (same as phrase budget, not rank-tracking).

Per query in `runModelAnswers`:

- **Web search** enabled for kinds: `discovery_problem`, `discovery_commercial`, `brand_recognition` (`web_search_preview` tool + optional `user_location`).
- One Responses request per query (`Promise.all` over queries).

## Token usage and cost

| Source | Behavior |
|---|---|
| Official usage | If response includes `usage.input_tokens` / `usage.output_tokens`, `openAiUsageMicrosFromResponse` converts using **gpt-4.1-mini list pricing** embedded in code (input $0.40 / 1M, output $1.60 / 1M). |
| Fallback estimate | If no usage block: **$0.006** with web search, **$0.0015** without (`visibility-openai-spend.ts`). |

## Budget enforcement (not post-hoc logging)

| Layer | Mechanism |
|---|---|
| Full check start | `estimateOpenAiFullCheckMicros` included in `runWithVisibilityFullCheckBudget` reserve (DFS + OpenAI worst-case) |
| Per OpenAI call | `withOpenAiVisibilityBudget` → **`visibility_reserve_provider_micros` before HTTP**; settle on usage or uncertain timeout |
| Tool total cap | `visibility_tool_daily` updated in `visibility_reserve_full_check` |
| Provider cap | `VISIBILITY_OPENAI_DAILY_BUDGET_USD` (default **$1**/day, separate from DFS lane ledger) |
| Enforce off | No reserve when `VISIBILITY_BUDGET_STORE=off` and `VISIBILITY_BUDGET_ENFORCE` off (dev/preview) |
| Enforce on, no store | Calls blocked (`budget_not_configured`) |

### What $1/day means (defaults)

| Env | Scope |
|---|---|
| `VISIBILITY_DAILY_BUDGET_USD` | DataForSEO lane ledger (prod/qa) for full-check reservation |
| `VISIBILITY_OPENAI_DAILY_BUDGET_USD` | OpenAI provider only |
| `VISIBILITY_TOOL_DAILY_BUDGET_USD` | **All** paid API micros for the tool (DFS + OpenAI + future providers) |

Recommendation: keep **tool total = $1** on public free check; tune per-provider sub-caps as needed.

Limits: `VISIBILITY_OPENAI_MAX_QUERIES_PER_CHECK` (default 4), `VISIBILITY_OPENAI_MAX_INPUT_TOKENS` (default 8000) — validation only; model unchanged.

## Cache / dedupe

No cross-visitor OpenAI cache in Phase A. Repeated identical prompts in the same check still issue separate calls (query set is stable per profile).

## Timeout / retries

- Timeout: **60s** per Responses call (`AbortSignal.timeout(60_000)`).
- No automatic retry loop; failures become `verdict: "unverified"` rows.

## Missing API key

`askOpenAi` returns `missing_api_key`; UI copy: “AI check is not configured in this environment.”

## What the result means (not ChatGPT SOV)

- Answers are **one-shot model responses**, optionally with OpenAI web search — **not** a guarantee the business appears in ChatGPT, Gemini, or any consumer chat product.
- **Brand recognition** requires web search to complete before a positive verdict (`webSearchCompleted`).
- **Google AI Overview** status comes from **DataForSEO SERP** (`aiStatus` on organic rows), not from OpenAI.

## Reserve vs typical (full check start)

| | USD | Notes |
|---|---|---|
| DFS typical | ~0.0205 | async on; poisoned per env |
| DFS **max reserve** | ~**0.0305** | poisoned on all Live tasks |
| OpenAI typical (4× web) | ~0.024 | $0.006/query estimate |
| OpenAI **max reserve** | ~**0.047** | max input/output tokens + web buffer |
| **Total max reserve** | ~**0.078** | `estimateFreeVisibilityCheckReserveMicros` |
| Total typical (docs) | ~**0.045** | `estimateFreeVisibilityCheckTypicalMicros` |

Surplus returned on settlement; per-call DFS/OpenAI blocked when over reserve headroom.

## Typical total check cost (estimates, no live calls)

| Component | Typical | Max (env toggles) |
|---|---|---|
| DataForSEO (3 organic + 2 profile) | ~**$0.021** | ~**$0.031** (poisoned + addons) |
| OpenAI (4 queries w/ web search) | ~**$0.024** (4 × $0.006) | higher if tokens exceed estimate |
| Backlinks | **$0** in free check (`BUSINESS_VISIBILITY_BACKLINKS=off`) |

**Combined typical:** ~**$0.045** / check. Daily caps: **$1** lane budget (DFS reserve) + **$1** OpenAI provider cap (defaults), plus visitor/full-check quotas.