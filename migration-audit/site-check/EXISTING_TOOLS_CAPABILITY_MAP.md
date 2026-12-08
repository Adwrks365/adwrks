# Existing tools capability map (code-verified)

**Primary user path:** `/בדיקת-אתר/`, `/en/website-check/` → `POST /api/site-check/` then `POST /api/business-visibility/`.  
**Planning refs:** `PROFESSIONAL_AUDIT_PLAN.md`, `FREE_BUSINESS_TOOLS_ROADMAP.md`.

## Public & embedded tools (Phase B1 inventory)

| Tool | HE URL | EN URL | Component(s) | API / data | Cost / quota | Reuse standalone? | Gaps |
|---|---|---|---|---|---|---|---|
| **Website & visibility check** | `/בדיקת-אתר/` (no URL change) | `/en/website-check/` | `SiteCheckTool`, `SiteCheckPage` | `POST /api/site-check/`, `POST /api/business-visibility/` | DataForSEO + OpenAI; visibility budget PR #71 | Already standalone | Paid components gated; no public SERP/AI expansion in B1 |
| **PageSpeed** | Article: `/בדיקת-מהירות-אתר/`; tool: `/כלי-בדיקה/בדיקת-מהירות-אתר/` | Article: `/en/website-speed-test/`; tool: `/en/tools/website-speed-test/` | `PageSpeedInsightsTool` | `GET/POST /api/pagespeed/` | Google PSI; ~3 runs/day key | **B1:** shared embed + standalone | No change to article embed pipeline |
| **ROI calculator** | Article: `/מחשבון-roi-מעודכן-2026/`; tool: `/כלי-בדיקה/מחשבון-roi/` | Article: `/en/roi-calculator-2026/`; tool: `/en/tools/roi-calculator/` | `RoiCalculator`, slot `data-adwrks-roi-calculator` | None | Free | **B1:** shared embed + standalone | ROAS/CPL/budget = extend `calculateRoi` / labels, not duplicate engine |
| **Pricing / website cost** | `/כמה-עולה-לבנות-אתר-מחירון-מחשבון/`, עמוד מחירון (`PricingCalculatorSection`) | EN equivalents | `PricingCalculator`, `getPricingCalculatorData` | None | Free | **לא במרכז B1** (ללא אישור) | Interactive checklist + טווח מחיר; לא נוסחאות ROI/ROAS |
| **Check-fit landing** | `/check-fit/` | `/en/check-fit/` | Marketing landing | — | Free | Not a scan tool | Lead funnel, not tools hub |
| **Contact / lead forms** | Site-wide | Site-wide | `POST /api/contact/` | Resend email | Free | N/A | **B1:** optional `agency_leads` via `AGENCY_LEADS_STORE=supabase` (fail-open) |

**Tools hub (B1):** `/כלי-בדיקה/`, `/en/tools/` — cards + nav only for `live` tools (`catalog.ts`). Planned menu labels exist without routes until built.

**ROI → ROAS / CPL / ad budget:** `calculateRoi()` in `get-roi-calculator-data.ts` already outputs **ROI %** and **ROAS %** from ad spend, CPL, conversion %, order value; future calculators should vary copy, defaults, and primary KPI—not fork math.

**Security vs SEO links:** Suspicious/malicious link checks (future) are **security** heuristics; **toxic backlinks** remain SEO/pro domain-authority (`domain-authority.ts`), pro-only and not public in B1.

| Capability | Exists | Production | Shown to user | Tests | Data source | Cost | Key code |
|---|---|---|---|---|---|---|---|
| Technical SEO (title, meta, H1, noindex, dup titles) | Yes | Yes | Yes (≤3 findings + audit metrics) | `report.test.ts` | Fetched HTML | Free | `parse-page.ts`, `findings.ts`, `audit-score.ts` |
| Broken internal links (sample) | Yes | Yes | If 404/410 | Partial via `report.test.ts` | Up to 8 probes | Free | `probe-link.ts`, `run-scan.ts` |
| Sitemap URL discovery | Yes | Yes (picker only) | No health report | None | `/sitemap.xml` | Free | `discover-sitemap.ts` |
| Site validity / fetch | Yes | Yes | Errors + partial notes | `scan-error-message.test.ts` | HTTP GET | Free | `fetch-page.ts`, `run-scan.ts` |
| Mobile PageSpeed (on tool) | Yes | If `PAGESPEED_API_KEY` | Perf score only | None on route | Google PSI | API quota 3/day | `api/pagespeed/route.ts`, `SiteCheckTool` |
| Standalone speed tool | Yes | Same key | 4 categories | None | PSI | Same | `PageSpeedInsightsTool.tsx` |
| Analytics / ad tags on **customer** site | **No** | — | — | — | — | — | — |
| Forms / contact signals | Yes | Yes | Findings + contact metric | Partial `report.test.ts` | HTML forms, tel, WhatsApp | Free | `contact-signals.ts` |
| Lead readiness (contact/purchase) | Partial | Yes | Audit score + insights | `report.test.ts` | HTML heuristics | Free | `audit-score.ts`, `business-insights.ts` |
| Structured data (JSON-LD) | Partial | Yes | Recommendation text only | No `analyzeRichResults` tests | Homepage JSON-LD | Free | `rich-results.ts`, `json-ld.ts` |
| Google organic visibility | Yes | `SEARCH_VISIBILITY_PROVIDER=live` + DFS creds | Yes | Many SERP tests | DataForSEO live advanced depth 20 | Paid ~$0.0055/task typical | `run-visibility-check.ts`, `dataforseo-live-task.ts` |
| AI visibility (OpenAI) | Yes | `live` + `OPENAI_API_KEY` | Yes | `ai-answer-classify.test.ts` etc. | OpenAI Responses + optional web search | Paid ~$0.006/query est. | `run-model-answer.ts` |
| Google AI Overview | Yes | With SERP task | Organic row `aiStatus` | SERP parse tests | DataForSEO SERP | Included in SERP | `parse-serp-items.ts` |
| Business profiles (on-site links) | Yes | Yes | Yes | `discover-profiles.test.ts` | Crawled pages | Free | `discover-profiles.ts` |
| Public profile SERP search | Yes | DFS creds | Yes | `search-public-profiles.*.test.ts` | 2× SERP depth 10 | Paid | `search-public-profiles.ts` |
| Google Maps URLs | Partial | Same | Yes, **ranking not measured** | `discover-profiles.test.ts` | URLs in HTML/SERP | SERP included | `google-maps-profile.ts` |
| Competitor analysis | **No** | — | AI `competitor_cited` only | Regression tests | AI text | OpenAI only | `ai-answer-classify.ts` |
| Backlinks summary | Yes | **`BUSINESS_VISIBILITY_BACKLINKS=on`** | **Not on screen** (email/internal) | `domain-authority*.test.ts` | DataForSEO backlinks | ~$0.02/summary | `domain-authority.ts` |
| Basic security audit | **No** | SSRF guard only | Not shown | None | — | Free internal | `fetch-page.ts` `isPublicHostname` |

## Budget / quota (Phase A)

| Mechanism | Code |
|---|---|
| Full-check reserve (DFS) | `visibility-full-check.ts`, `business-visibility/route.ts` |
| Per API cache + inflight | `visibility-dataforseo-gate.ts`, `visibility-budget.ts` |
| Visitor quota (not cookie-only when Supabase) | `quota.ts` + `visibility_consume_visitor_check` |
| OpenAI daily cap (separate) | `visibility-openai-spend.ts`, `visibility_record_provider_micros` |
| Kill switch | `VISIBILITY_KILL_SWITCH`, `provider-mode.ts` |

## Reuse for new tools

See `FREE_BUSINESS_TOOLS_ROADMAP.md` for standalone packaging and gaps.