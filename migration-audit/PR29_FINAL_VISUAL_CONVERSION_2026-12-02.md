# PR #29 — Final Visual & Conversion Adjustments (2026-12-02)

## Scope delivered

1. **Pilot-only popup** (`telAvivPilotPopupConfig`) — copy without «הקשר תל אביב» / «חיפוש לפי אזור…»; centered title/description; logo header variant; form/API unchanged. Other location pages still use `locationPopupConfig`.
2. **Hero** — removed «בדקו את האתר»; primary CTA + phone only, centered.
3. **Icons** — benefit cards + page-wide `loc-pilot-icon-shell` (32–36px icon, ~60px badge, centered on cards).
4. **QA** — `migration-audit/tel-aviv-pilot-qa/` (incl. `tel-aviv-pilot-popup-desktop-1440.png`, `tel-aviv-pilot-popup-mobile-390.png`).

## Local QA snapshot

- `siteCheckRemoved`: true
- Popup headline/desc: approved Hebrew strings
- Regression: חיפה / ירושלים / כרמיאל — no `.sp-page--tel-aviv-pilot`
- Internal links: 9/9 → 200 on localhost preview

## Preview

`https://adwrks-git-feat-tel-aviv-location-pilot-seo-adwrks.vercel.app/סוכנות-שיווק-דיגיטלי-בתל-אביב/`

(No merge / prod deploy in this step.)