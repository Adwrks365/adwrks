# Professional audit plan

**Scope:** Manager-only professional audit behind a secure admin surface. **No auto-run on lead submit.**  
**Phase B1:** Admin shell + leads archive schema only — **no professional paid runs.**

## Principles

- Only authorized admins can start a professional run.
- Every run shows **estimated cost** (DataForSEO + OpenAI + optional backlinks) before execution.
- Results link to the **free check** / lead record when present; manual URL entry when not.
- Reports stored, branded **ADWRKS 365**, export **PDF Hebrew + English**.
- Reuse Phase A budget SQL (lanes: `prod`, `qa`, **`professional`**) with higher caps by env.

## 1. Secure admin interface

| Area | B1 status | Plan |
|---|---|---|
| Auth | **Implemented (shell)** | Supabase Auth; profile row `agency_admin_profiles`; no public signup |
| Routes | **Implemented** | `/admin/`, `/admin/login/`; `noindex, no-store` middleware |
| API guard | **Implemented** | `/api/admin/login|logout|leads` — session + role on server |
| service_role | **Server only** | Lead persist from contact route via service client when enabled |
| Professional run | **B2** | `/admin/pro-audit/` placeholder |
| Audit log | **B2+** | `agency_check_runs` table proposed in B1 SQL |

## 2. Permissions

| Role | Capabilities |
|---|---|
| Admin | Run professional audit, view all reports, export PDF, link leads. |
| Manager (read) | View reports, no paid run. |
| Public | Free check only (current product). |

## 3. Lead management

- Ingest from existing site-check form (`site-check` formId) without triggering professional runs.
- Store `lead_id`, email, phone, URL, locale, timestamp.
- **Link** `lead_id` → `check_run_id` (free) and optionally → `professional_run_id`.
- Admin UI: search lead → open free snapshot → “Run professional audit” (explicit click).

## 4. Manual URL run

- Admin enters URL (normalize like `normalizePageSpeedTargetUrl` / site-check).
- Optional override: business name, market, phrases, location granularity.
- Preflight: provider balance + lane budget + component selection.

## 5. Cost preview (before run)

Show line items from `DATAFORSEO_COST_MAP.md` + `OPENAI_VISIBILITY_COST_MAP.md`:

| Component | Default in pro picker |
|---|---|
| Organic SERP (per phrase, depth) | ✓ configurable count |
| Public profiles | ✓ |
| AI queries (OpenAI) | ✓ selectable kinds |
| Backlinks summary + samples | ✓ (`BUSINESS_VISIBILITY_BACKLINKS`) |
| PageSpeed (PSI) | optional |

Display **min / typical / max** micros; block run if `visibility_assert_full_check_affordable` fails.

## 6. Component picker (professional)

- **Backlinks** — `fetchDomainAuthority`, optional live sample rows.
- **Competitor analysis** — *new*: SERP comparison for N competitor domains / phrases (not in free check today).
- **Search volumes** — *new*: DataForSEO keywords API or similar (not implemented).
- **SEO opportunities** — extend on-page scan + JSON-LD + content gap heuristics.
- **AI** — multi-query pack, document web-search completion rules.
- **Google Maps** — *new*: local pack / Places insights (today: link detection only).
- **Measurement & lead readiness** — forms, tags, contact paths, CTA heuristics (*tags not implemented in free scan*).

## 7. Report storage

- Persist JSON report + HTML snapshot + settlement metadata (`visibility_full_check_runs`, API charges).
- Retention policy env-driven; PII minimization on lead fields.

## 8. Branded PDF export

- Template: ADWRKS 365 logo, colors, disclaimer (sampled scan, not legal/SEO guarantee).
- Hebrew RTL + English LTR sections; shared data layer from stored JSON.

## 9. Phased development

| Phase | Deliverable |
|---|---|
| **B1** | Admin shell, leads list (Supabase optional), `agency_check_runs` schema SQL **not applied**; reuse public engines only in planning |
| **B2** | Manual URL professional run, component picker, `professional` lane budget enforcement before paid calls |
| **B3** | Backlinks + tag/pixel detector (public); distinguish security link scan vs SEO toxic links |
| **B4** | Keyword volume, competitors, Maps depth |
| **B5** | Branded PDF export HE/EN |
| **C1–C2** | Additional public tools + hub SEO (see `FREE_BUSINESS_TOOLS_ROADMAP.md`) |

### B1 lead ↔ check separation

- `agency_leads`: CRM-light fields + `idempotency_key` (day + phone + path + tool)
- `agency_check_runs`: archive JSON, `lane` ≠ visibility cache; **do not** use `visibility_*` cache as report archive
- Lead submit does **not** trigger professional or extra visibility runs

## 10. Explicit non-goals (Phase A/B start)

- No professional run on lead webhook.
- No public URL for professional audit.
- No merge to production without owner approval on spend caps.