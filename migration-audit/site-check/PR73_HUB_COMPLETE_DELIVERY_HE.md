# PR #73 — השלמת מרכז כלים (תוכן + מעברים + עיצוב)

## עיצוב / מעברים

- Hero מורחב עם fade לזרימה לקטלוג.
- `tools-hub-flow` עם gradient רך בין מקטעים, גבולות עדינים במקום פסים חדים.
- קטלוג על `section-tone-gradient`; עזרה על `sky`; SEO לבן; יתרונות muted; FAQ; CTA כהה צמוד ל-footer.
- כרטיסי מוצר: אייקון גדול יותר, CTA כפתור, גריד 3/2/1 ללא שינוי.

## תוכן שנוסף

- Hero: תיאור מעודכן, 4 perks, תג **מספר כלים פעילים** מ-`liveToolsForHub`.
- קטלוג: H2 + תיאור מעל הסינון.
- מקטע 4 כרטיסים + קישורי שירות.
- מקטע SEO/AEO עם כותרות משנה, פסקאות ו-callout שקיפות מגבלות.
- FAQ (6 שאלות).
- CTA: «הנתונים הם רק ההתחלה…» + שני כפתורים.

## QA (HEAD סופי)

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | PASS |
| `npm run build` | PASS |
| `qa-pr73-preview-smoke.mjs` | `PR73_PREVIEW_SMOKE_OK` |
| `qa-pr73-hub-screenshots.mjs` | 6 צילומי hub HE/EN |

## הרחבת קטלוג

`PR73_TOOLS_EXPANSION_ROADMAP_HE.md` — ללא פיתוח ב-PR זה.

## ללא שינוי

API · routes · seoTitle/seoDescription (meta) · analytics · SQL · #74

**ללא merge — ממתין לאישור.**