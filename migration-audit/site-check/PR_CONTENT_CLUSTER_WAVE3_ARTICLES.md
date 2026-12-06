# PR — Content cluster wave 3 (new articles)

## Summary

Two new **bilingual** articles (HE + EN), no URL changes to existing posts:

| Topic | Hebrew | English |
|-------|--------|---------|
| Free Google ranking check | `/איך-לבדוק-מיקום-בגוגל-בחינם/` | `/en/how-to-check-google-rankings-free/` |
| Choosing search phrases | `/בחירת-ביטויי-חיפוש-לקידום/` | `/en/choosing-search-phrases-seo/` |

- Metadata, FAQ `FAQPage` JSON-LD, hero image (`seo-future-1.webp`), H2/H3, internal links to visibility/speed tools and cluster articles.
- Route pairs + `POST_EN` entries for hreflang (`routes.ts`, `generate-i18n-data.mjs`).
- Routable index regenerated (281 paths).

## How to apply / re-run

```bash
cd web
node scripts/add-content-cluster-wave3-articles.mjs   # idempotent marker
node scripts/generate-routable-path-index.mjs
node scripts/audit-en-multilingual-seo.mjs
npm run build
```

## Test plan (preview)

- [ ] HE/EN article renders with hero, FAQ sections, natural CTA to `/בדיקת-אתר/` / `/en/website-check/`
- [ ] hreflang alternates between the two pairs
- [ ] No ranking guarantees in copy; AI Overview / CWV framed as signals/samples
- [ ] Cross-links between the two new posts and beginners / SEO 2026 articles
- [ ] Sitemap includes new URLs

## Merge policy

**Do not merge until explicit owner approval** (wave 3 only).