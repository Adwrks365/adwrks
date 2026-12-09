# PR #77 — עיצוב סופי ופוטר קומפקטי

**Baseline:** `330f6aa` → **HEAD:** *(לאחר push)*  
**סטטוס:** ממתין לאישור עיצוב — **ללא merge**

## 1. יישור ומעברים (כלי סריקה)

**שורש:** `.site-check-workspace` הוגבל ל-`42rem` בעוד מקטעי שיווק השתמשו ב-`max-w-7xl` / גריד 12 עמודות לא סימטרי ל-3 כרטיסים.

**תיקון (scoped `.wave2-scan-tool-page` ב-`wave2-scan-tool.css`):**
- `--pro-scan-content-width: min(72rem, 100%)` לכל הקונטיינרים
- `margin-inline: auto` ל-workspace, גרידים ו-callout
- גריד יתרונות/מה מקבלים: **3 עמודות** בדסקטופ (במקום 12-column offset)
- דוח בתוך פאנל עם רקע עדין ו-border
- מעברי `section-tone` (muted / white / sky) ו-FAQ gradient

## 2. CTA תחתון

- `ToolsHubClosingCta` (שפת PR #75) + `tools-hub-before-footer`
- `ctaEyebrow` / `ctaMicro` ב-`wave2-scan-tool-copy.ts`

## 3. פוטר קומפקטי

- רכיב `FooterToolsNav` — קישור hub + חץ נפרד, רשימה סגורה כברירת מחדל
- כלים מ-`liveToolsForHub(locale)` — ללא hardcode
- קישורים ב-DOM גם כשסגור (`inert` + max-height) לקרולרים
- כותרת: **כלי בדיקה ומחשבונים** / **Business Tools & Calculators**

## 4. אמינות

ללא שינוי לוגיקת `330f6aa` (אימייל, JS tags, cache revision, ציון בסיסי).

## 5. QA (שרת `http://127.0.0.1:3488` אחרי `npm run build`)

| בדיקה | תוצאה |
|--------|--------|
| typecheck + build | ✓ |
| unit tests | ✓ |
| wave2 fixtures | ✓ |
| wave2 security | ✓ |
| wave2 distributed quota | ✓ |
| PR73 public tools SEO (20) | ✓ |
| PR73 hub filter | ✓ |
| PR73 console | ✓ |
| Google Tags E2E (`VERCEL_ENV=production`) | ✓ |
| PR68 smoke | ✓ |
| public-scan-pg | ✓ |
| visibility-pg | ✓ |
| wave2 scan-api | 429 (מכסה מקומית — לא רגרסיית קוד) |
| wave2-visual | רוב הצילומים ב-`migration-audit/site-check/wave2-screenshots/` (כולל פוטר hub סגור/פתוח); נכשל footer ב-home בסוף — להשלים על Preview |

צילומים: **לפני/אחרי סריקה** ל-tags/leads HE/EN × 5 רוחבים; hub + דפי כלים.

## 6. Preview

לאחר push — Vercel Ready על branch PR #77.

---

**לא בוצע merge.**