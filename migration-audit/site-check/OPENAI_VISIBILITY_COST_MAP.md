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

Recording: `recordOpenAiVisibilitySpend` → Supabase RPC `visibility_record_provider_micros` when `VISIBILITY_BUDGET_STORE=supabase`, separate daily cap `VISIBILITY_OPENAI_DAILY_BUDGET_USD` (default **$1**).

OpenAI spend is **not** included in the DataForSEO full-check reserve (`estimateDataForSeoFreeVisibilityCheckMicros`).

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

## Typical total check cost (estimates, no live calls)

| Component | Typical | Max (env toggles) |
|---|---|---|
| DataForSEO (3 organic + 2 profile) | ~**$0.021** | ~**$0.031** (poisoned + addons) |
| OpenAI (4 queries w/ web search) | ~**$0.024** (4 × $0.006) | higher if tokens exceed estimate |
| Backlinks | **$0** in free check (`BUSINESS_VISIBILITY_BACKLINKS=off`) |

**Combined typical:** ~**$0.045** / check. Daily caps: **$1** lane budget (DFS reserve) + **$1** OpenAI provider cap (defaults), plus visitor/full-check quotas.