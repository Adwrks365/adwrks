# PR — Visibility check page UI/UX polish

**Branch:** `feat/visibility-page-ui-polish`  
**Baseline:** `2d95efd` (post PR #60 / #61)

## Scope

Design-only polish for `/בדיקת-אתר/` and `/en/website-check/`. No changes to scan APIs, live report UI, metadata/schema, URLs, lead forms, tracking payloads, or global header/footer.

## Changes

- Hero: larger title, panel shadow, URL bar + CTA with submit icon, trust line from existing copy (`badge`, `immediateNote`).
- Marketing sections: centered headers; 7 feature cards (4+3 desktop grid); 3-step flow with connectors; demo as metric cards; SEO/AEO/GEO pillars + channels callout; audience/improve icon cards; dark CTA band; scoped FAQ styling under `.site-check-page .site-check-faq`.
- Icons: `SiteCheckIcons.tsx` additions for cards and CTA.
- CSS: scoped under `.site-check-page` / marketing class names in `globals.css`.

## QA

| Check | Result |
| --- | --- |
| `npm run build` | Pass |
| `marketing-content.test.ts` | Pass (16 FAQ HE/EN) |
| `qa-pr60-mock-lead.mjs` @ `:3107` | Pass (mock contact, `site_check_complete` in bundle) |
| HE / EN pages | Manual + screenshots |
| RTL / LTR | Layout uses logical properties where added |
| 320px+ | Mobile screenshots @ 390px; no intentional horizontal scroll in marketing grids |
| Metadata / H1 / SSR | Unchanged in page registry and copy |

## Screenshots

Before: production `https://adwrks.co.il` (baseline `2d95efd`).  
After: local production build (`next start`).

Folder: `migration-audit/site-check/screenshots-visibility-ui-polish/`

- `he-desktop-before.png` / `he-desktop-after.png`
- `he-mobile-before.png` / `he-mobile-after.png`
- `en-desktop-before.png` / `en-desktop-after.png`
- `en-mobile-before.png` / `en-mobile-after.png`

Capture script: `web/scripts/capture-visibility-page-screenshots.mjs`

## Vercel Preview

- https://adwrks-git-feat-visibility-page-ui-polish-adwrks.vercel.app
- HE: `/בדיקת-אתר/` · EN: `/en/website-check/`
- PR: https://github.com/Adwrks365/adwrks/pull/62

## Merge policy

Do **not** merge or deploy until owner approval.