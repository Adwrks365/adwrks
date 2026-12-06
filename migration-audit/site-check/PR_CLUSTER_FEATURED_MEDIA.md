# PR — Cluster article featured images (knowledge hub cards)

## Problem
Four articles shared `featuredMedia: 20668` (`digital-marketing-russian-language.webp`) on blog/knowledge-hub cards, while wave 3 heroes/OG already used distinct WebP assets.

## Fix
| Post ID | Article | `featuredMedia` | WebP | OG image |
|---------|---------|-----------------|------|----------|
| 22850 | מיקום בגוגל בחינם (HE+EN) | 22289 | `google-search-console-removebg.webp` | same |
| 22851 | בחירת ביטויי חיפוש (HE+EN) | 22415 | `Aeo-search-e1770634863897.webp` | same |
| 22840 | בניית אתרים ברוסית | 22126 | `5-4.webp` | same |
| 22841 | קידום אתרים ברוסית | 20373 | `marketing-russian.webp` | same |

ALT updated in `media.json` where assets were untagged (22289, 22415, 20373).

## Re-run
```bash
cd web && node scripts/fix-cluster-featured-media.mjs
```

## Test plan (preview)
- [ ] `/blog/` + `/en/blog/` — four cards show four different images
- [ ] Each article `PageHero` matches card + `og:image`
- [ ] No title/URL/date/metaDescription changes