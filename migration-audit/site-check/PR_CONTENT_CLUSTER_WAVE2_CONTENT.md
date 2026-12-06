# PR — Content cluster Wave 2 (article deepening)

**Branch:** `feat/content-cluster-wave2-content`  
**Scope:** הרחבת מאמרים קיימים ב-AEO / AI Overviews / SEO למתחילים — **ללא** URL חדשים, **ללא** מאמרים חדשים, **ללא** שינוי תאריכי פרסום.

## עמודים

| עמוד (HE) | עמוד (EN) | תוספת |
|-----------|-----------|--------|
| `/מהו-aeo-האם-יחליף-את-seo/` | `/en/what-is-aeo/` | סעיף «איך בודקים הופעה ב-AI» + קישור ל-seo-2026 |
| `/seo-2026-ai-answers/` | `/en/seo-2026-ai-answers/` | צ׳קליסט AI Overviews + קישור ל-AEO |
| `/קידום-אתרים-מדריך-למתחילים/` | `/en/seo-guide-for-beginners/` | מודול בדיקה עצמית (נראות, מהירות, Search Console) |
| `/עתיד-ה-seo-…/` | `/en/future-of-seo-2025/` | ממגמות לבדיקת מצב + קישורי מדריך |

מזהה: `adwrks-cluster-wave2-2026` · קובץ: `article-cluster-wave2-content-2026.ts`

## QA

```bash
cd web && npx tsx scripts/qa-content-cluster-wave2-content.mjs
cd web && npm run build
```

**אין merge** עד אישור.