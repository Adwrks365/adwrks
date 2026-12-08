# Professional audit plan (Phase A — planning only)

**Scope:** Manager-only professional audit behind a secure admin surface. **No implementation in Phase A.** **No auto-run on lead submit.**

## Principles

- Only authorized admins can start a professional run.
- Every run shows **estimated cost** (DataForSEO + OpenAI + optional backlinks) before execution.
- Results link to the **free check** / lead record when present; manual URL entry when not.
- Reports stored, branded **ADWRKS 365**, export **PDF Hebrew + English**.
- Reuse Phase A budget SQL (lanes: `prod`, `qa`, **`professional`**) with higher caps by env.

## 1. Secure admin interface (future)

| Area | Plan |
|---|---|
| Auth | Supabase Auth or existing agency SSO; `service_role` never in browser. |
| Routes | `/admin/visibility/*` (or separate Vercel project); middleware role check. |
| Audit log | Who ran which check, cost settled, lead id. |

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
| B1 | Admin auth shell, lead list, link free `check_run_id` |
| B2 | Manual URL professional run with component picker + cost gate |
| B3 | Backlinks + email-grade sections on screen (reuse `domain-authority`) |
| B4 | PDF export HE/EN |
| B5 | Competitor + volume APIs (vendor selection, budget split) |
| B6 | Maps / local pack module |

## 10. Explicit non-goals (Phase A/B start)

- No professional run on lead webhook.
- No public URL for professional audit.
- No merge to production without owner approval on spend caps.