# Free business tools roadmap (planning only)

Ordered by **lead potential**, **SEO**, and **reuse** of verified code. Costs are estimates from code/docs; no live API calls in planning.

## Legend

| Column | Meaning |
|---|---|
| Reuse | Functions/files already in repo |
| Gap | Net-new work |
| API $ | Typical marginal cost per run |
| Complexity | S / M / L |
| ADWRKS services | Natural upsell |

## Tools (priority order)

### 1. On-page SEO snapshot (standalone)

| | |
|---|---|
| Reuse | `rankIssues`, `buildAuditScore`, `parsePageHtml` |
| Gap | Dedicated URL, single-page mode, shareable result card |
| API $ | Free (fetch only) |
| Complexity | S |
| Audience | SMB owners |
| Leads | High |
| SEO | High (Hebrew “בדיקת SEO לאתר”) |
| Services | SEO, website building |

### 2. Google rank spot-check (3 phrases)

| | |
|---|---|
| Reuse | `runVisibilityCheck`, budget gate Phase A |
| Gap | Standalone UI without full visibility suite |
| API $ | ~$0.015–0.02 (DataForSEO) |
| Complexity | M |
| Audience | Local businesses |
| Leads | Very high |
| SEO | High |
| Services | SEO, Google Ads |

### 3. AI mention sampler

| | |
|---|---|
| Reuse | `runModelAnswers`, OpenAI provider cap |
| Gap | Clear disclaimer (not ChatGPT rank); smaller query pack |
| API $ | ~$0.006/query |
| Complexity | M |
| Audience | Marketing managers |
| Leads | High |
| SEO | Medium (“נראות ב-AI”) |
| Services | SEO, AIO |

### 4. Mobile speed score (existing article embed)

| | |
|---|---|
| Reuse | `/api/pagespeed/`, `PageSpeedInsightsTool` |
| Gap | Lightweight landing + quota messaging |
| API $ | Google PSI key (quota 3/day) |
| Complexity | S |
| Audience | All |
| Leads | Medium |
| SEO | High (“בדיקת מהירות”) |
| Services | Hosting, website building |

### 5. Contact & click-to-call checker

| | |
|---|---|
| Reuse | `hasVisitorContactPath`, `contact-signals` |
| Gap | Standalone report |
| API $ | Free |
| Complexity | S |
| Audience | Local services |
| Leads | Medium |
| SEO | Medium |
| Services | Website building |

### 6. JSON-LD / rich-result spot check

| | |
|---|---|
| Reuse | `analyzeRichResults` |
| Gap | Validator copy vs Google rules (partial today) |
| API $ | Free |
| Complexity | M |
| Services | SEO |

### 7. Public profile finder

| | |
|---|---|
| Reuse | `searchPublicProfiles`, `discoverPublicProfiles` |
| Gap | Standalone; Maps ranking still out of scope |
| API $ | ~2 SERP calls |
| Complexity | M |
| Services | Maps, social, SEO |

### 8. Suspicious / toxic link checker (organic standalone)

| | |
|---|---|
| Reuse | Backlinks parsers (`domain-authority-parse`) as seed |
| Gap | Dedicated inbound link fetch, spam heuristics, no paid campaign changes |
| API $ | DataForSEO backlinks endpoints (~$0.02+ per domain) |
| Complexity | L |
| Audience | Site owners worried about penalties |
| Leads | Medium |
| SEO | Medium (“קישורים חשודים”) |
| Services | SEO, reputation |

### 9. SSL & security headers

| | |
|---|---|
| Reuse | Fetch layer only |
| Gap | TLS + header probe module |
| API $ | Free |
| Complexity | M |
| Services | Hosting, website building |

### 10. Analytics / pixel detector

| | |
|---|---|
| Reuse | None today |
| Gap | Full HTML scan rules for GA4, GTM, Meta, Ads |
| API $ | Free |
| Complexity | M |
| Services | Google Ads, analytics setup |

### 11. Competitor compare (light)

| | |
|---|---|
| Reuse | SERP rows only |
| Gap | Side-by-side domains for fixed phrases |
| API $ | N × DataForSEO tasks |
| Complexity | L |
| Services | SEO, PPC |

## PricingCalculator (existing — not in hub B1)

| | |
|---|---|
| Component | `PricingCalculator` + `PricingCalculatorSection` on hosting/pricing pages |
| Article | `/כמה-עולה-לבנות-אתר-מחירון-מחשבון/` |
| Purpose | **Website build cost** checklist (features → indicative range), not ad ROI |

**Future hub item (needs owner approval):** standalone **«מחשבון עלות בניית אתר»** could reuse `PricingCalculator` with tool-page SEO copy distinct from the long-form article and from the **service pricing page** (which is commercial IA, not an interactive estimator). Do not conflate with ROI/ROAS/CPL calculators.

## Cross-cutting

- All paid tools must use **`visibility-budget`** lanes (prod free tools vs `professional`).
- Visitor limits: Supabase visitor key (not cookie-only).
- Kill switch: `VISIBILITY_KILL_SWITCH=on`.
- No Scrapingdog in production roadmap (DataForSEO primary per owner decision).

## Phase roadmap (owner-approved)

| Phase | Scope |
|---|---|
| **B1** | Full capability map; tools hub HE/EN; standalone PageSpeed + ROI (reuse components); admin shell `/admin/`; leads + `agency_check_runs` SQL **proposal only**; no paid API expansion |
| **B2** | Professional audit engine + `professional` lane budget ($5/day est.); cost preview UI |
| **B3** | Backlinks on screen + measurement/pixel detector (public) |
| **B4** | Keyword research, competitors, Maps depth |
| **B5** | Branded PDF reports HE/EN |
| **C1** | New public paid tools under shared $1/day public cap (future) |
| **C2** | Hub SEO/AEO expansion, more `live` nav entries |

## B1 delivered (public)

- Hub: `/כלי-בדיקה/`, `/en/tools/`
- Nav mega-menu: 3 categories, **3 live links** + “all tools” hub footer link
- Standalone: speed + ROI only; visibility links to existing `/בדיקת-אתר/` paths
- Sitemap, hreflang, breadcrumbs, JSON-LD via `lib/tools/schema.ts`
- Articles unchanged; embeds via `ArticleHtmlWithEmbeds` + ROI slot

## Budget split (unchanged in B1)

- Public visibility tool: existing PR #71 caps; **no** new per-tool dollar allocation
- Future public paid tools: shared **$1/day** public ceiling (planning)
- Professional: **not enabled** until B2 (`lane: professional`, `tool_id: visibility_pro`)

## Suggested build waves (legacy ordering)

1. **Wave 1:** On-page snapshot, speed (promote existing), contact checker.  
2. **Wave 2:** Rank spot-check + AI sampler (budget-hardened).  
3. **Wave 3:** Profiles + JSON-LD tool.  
4. **Wave 4:** Suspicious links (security) + analytics detector.  
5. **Wave 5:** Competitor light + pro-only backends from `PROFESSIONAL_AUDIT_PLAN.md`.