# PR — Content cluster Wave 1 (internal links only)

**Branch:** `feat/content-cluster-wave1-links`  
**Scope:** קישורים פנימיים לכלי בדיקת נראות ומהירות — ללא מאמרים חדשים, ללא שינוי URL/metadata/schema/API/tracking.

## עמודים שעודכנו

### מאמרים (enrichment `adwrks-cluster-wave1-2026`)

| עמוד | יעד | טקסט עוגן (דוגמה) |
|------|-----|-------------------|
| `/קידום-אתרים-מדריך-למתחילים/` | `/בדיקת-אתר/` | בדיקת נראות חינמית |
| `/מדריך-קידום-העסק-בגוגל/` | `/בדיקת-אתר/` | בדיקת נראות העסק |
| `/פרסום-בגוגל-מפות/` | `/בדיקת-אתר/` | נראות אורגנית וסקירות AI |
| `/קידום-ממומן-מול-קידום-אורגני/` | `/בדיקת-אתר/` | בדיקת מיקום ונראות בחינם |
| `/צמיחה-עסקית-באמצעות-קידום-באינטרנט/` | `/בדיקת-אתר/` | בדיקת נראות בגוגל וב-AI |
| `/google-business-profile/` | `/בדיקת-אתר/` | בדיקת נראות אונליין |
| `/קידום-אתרים-בגוגל/` | `/בדיקת-אתר/` | כלי בדיקת הנראות החינמי |
| `/שיפור-מהירות-אתר-2026-pagespeed/` | `/בדיקת-אתר/` + `/בדיקת-מהירות-אתר/` | בדיקת נראות העסק · בדיקת המהירות |
| `/עתיד-ה-seo-…/` | `/בדיקת-אתר/` | בדיקת נראות חינמית |
| `/en/seo-guide-for-beginners/` | `/en/website-check/` | free visibility check |
| `/en/paid-vs-organic-seo/` | `/en/website-check/` | free visibility check |
| `/en/business-growth-through-seo/` | `/en/website-check/` | business visibility check |
| `/en/google-maps-advertising/` | `/en/website-check/` | free organic and AI visibility check |
| `/en/google-business-profile/` | `/en/website-check/` | free visibility check |
| `/en/google-seo/` | `/en/website-check/` | free website visibility tool |
| `/en/future-of-seo-2025/` | `/en/website-check/` | free visibility check |
| `/en/website-speed-optimization-2026-pagespeed/` | `/en/website-check/` + `/en/website-speed-test/` | PageSpeed testing · visibility check |

### כלים (הדדיות + lead enrichment קיים)

| עמוד | קישורים נוספים |
|------|----------------|
| `/בדיקת-מהירות-אתר/`, `/en/website-speed-test/` | → בדיקת נראות (batch16 lead + cross-links אחרי הכלי) |
| `/שיפור-מהירות-…/`, `/en/website-speed-optimization-…/` | `injectPageSpeedCrossLinks` — visibility check |
| `/בדיקת-אתר/`, `/en/website-check/` | טיפ תקינות → בדיקת מהירות (`marketing-content.ts`) |

### שירותים וניווט

| עמוד | שינוי |
|------|--------|
| `/שירותי-שיווק-דיגיטלי/`, `/en/digital-marketing-services/` | שורת כלים (לא Section כפול לתפריט) |
| `/seo/`, `/en/seo/` | ללא שכפול — `SEO_MID_CTA.checkHref` קיים |
| `PRIMARY_NAV` HE+EN | תפריט **כלים חינמיים** (2 ילדים) — השלמה שחסרה ב-baseline |

### מאמרים עם קישור קיים (נבדקו, לא שוכפלו)

`seo-2026-ai-answers`, `מהו-aeo` / `what-is-aeo`, `עתיד-ה-seo` (HE pilot) — נשארו כפי שהם.

## בדיקת תקינות

```bash
cd web && npx tsx scripts/qa-content-cluster-wave1-links.mjs
```

## Build

```bash
cd web && npm run build
```

- `generate-routable-path-index.mjs` — ללא שינוי נתיבים
- `audit-en-multilingual-seo.mjs` — All checks passed
- `next build` — הצלחה

## קבצים עיקריים

- `web/src/lib/content/article-cluster-wave1-linking-2026.ts`
- `web/src/lib/content/article.ts` (wire)
- `web/src/lib/content/post-21496-polish-content.ts` (speed ↔ visibility)
- `web/src/lib/content/article-final-rollout-batch16-20-enrichment-2026.ts`
- `web/src/lib/pages/site-check/marketing-content.ts`
- `web/src/lib/pages/services/hub-content.ts` (+ EN)
- `web/src/components/services/ServiceHubPage.tsx`
- `web/src/lib/site.ts` (nav כלים חינמיים)

**אין merge** עד אישור.