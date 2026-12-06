# PR: Visibility page SEO / AEO / GEO content

**Branch:** `feat/visibility-page-seo-aeo-content`  
**Scope:** Content, on-page SEO, structured data, marketing sections below the tool — no changes to scan/visibility engines, forms, quotas, or tool UI chrome.

## Page structure (after)

1. **Hero + tool** (unchanged position) — URL form, scan, visibility step 2, report
2. **What the check includes** — 7 cards
3. **How it works** — 3 steps
4. **Sample report** — static illustration (`aria-hidden` demo block + disclaimer)
5. **Google vs AI** — SEO / AEO / GEO explainer
6. **Who it's for**
7. **How to improve** — tips + internal service links
8. **CTA** — contact + anchor to `#site-check-url`
9. **FAQ** — 16 Q&A (aligned with real product capabilities)
10. (Existing lead forms remain inside the tool only)

## SEO before → after

| | HE | EN |
|---|----|----|
| **Title** | בדיקת נראות לעסק \| Adwrks 365 | Business visibility check \| Adwrks 365 |
| **New title** | בדיקת אתר בחינם – SEO, מיקומים בגוגל ונראות ב-AI \| ADWRKS | Free website check – SEO, Google rankings & AI visibility \| ADWRKS |
| **New description** | (per brief — גוגל, AI, ChatGPT, דוח, ללא התחייבות) | Free Google / AI Overviews / OpenAI sample report |
| **H1** | בדיקת נראות לעסק | Free business visibility check on Google and AI |
| **?focus=seo H1** | בדיקת SEO ומיקום האתר בגוגל וב-AI | Free SEO check — Google rankings and AI visibility |

Canonical, paths (`/בדיקת-אתר/`, `/en/website-check/`), hreflang, sitemap entries unchanged.

## JSON-LD

Existing graph retained and updated:

- `WebPage` — `name` / `description` from copy
- `WebApplication` — `offers.price: 0`, `name` = page H1 title
- `BreadcrumbList` — short label «בדיקת אתר» / «Website check»
- `FAQPage` — 16 entities from marketing FAQ

## Internal links

**Added on visibility page (improve section):**

- `/seo/` · `/en/seo/`
- `/website-building/` · `/en/website-building/`
- `/פרסום-בגוגל-מפות/` · `/en/google-maps-advertising/`
- `/seo-2026-ai-answers/` · `/en/seo-2026-ai-answers/`

**Touched elsewhere (one line each):**

- `seo-content.ts` / `seo-content.en.ts` — mid-page CTA mentions free visibility check (existing `checkHref` unchanged)

## Future article ideas (not published)

- Practical phrase selection for visibility checks
- Reading AI report signals (mention vs recommendation vs citation)
- Search Console vs free check
- Local business vs store report differences

## Test plan

```bash
cd web
npx tsx --test "src/lib/pages/site-check/**/*.test.ts"
# optional regression
Remove-Item Env:DATAFORSEO_LOGIN, Env:DATAFORSEO_PASSWORD -ErrorAction SilentlyContinue
npx tsx --test "src/lib/business-visibility/**/*.test.ts"
npm run build
```

Manual: HE/EN desktop + mobile, view-source for static marketing HTML, FAQ schema, `#site-check-url` CTA, `?focus=seo` H1.

## Tests (2026-12-06)

| Check | Result |
|-------|--------|
| `site-check/**/*.test.ts` | 2/2 pass |
| `business-visibility/**/*.test.ts` (no `DATAFORSEO_*`) | 122/122 pass |
| `npm run build` | pass |
| SSR HTML (local `next start :3105`, before running tool) | marketing H2/FAQ + JSON-LD `FAQPage` ×16 in initial HTML |

## Vercel Preview

- Deployment: https://vercel.com/adwrks/adwrks/AkjHhnJ6mKW9sBDL8Fq88cqBvTkV  
- Host: `adwrks-git-feat-visibility-page-seo-aeo-content-adwrks.vercel.app` (SSO-protected in this environment)  
- PR: https://github.com/Adwrks365/adwrks/pull/60  

## Screenshots

Local build captures (for PR review; add mobile on Preview after login):

- `migration-audit/site-check/screenshots-pr60/he-desktop-hero.png`