# PR #34 — תיקונים נקודתיים לפני שחרור (גל 2)

**ענף:** `feat/nationwide-location-rollout-wave-2`  
**Preview:** `https://adwrks-git-feat-nationwide-location-rollout-wave-2-adwrks.vercel.app` (לאחר push)

---

## 1. אנגלית — אזור ירושלים (גל 4)

| בדיקה | תוצאה |
|--------|--------|
| `GET /en/digital-marketing-jerusalem-area/` | **404** (middleware) |
| sitemap-en.xml | **אין** `digital-marketing-jerusalem-area` |
| hreflang בעמוד HE ירושלים והסביבה | **אין** קישור `en` לנתיב העתידי |
| EN nav / Hub regions | **לא** מציגים jerusalem-area |
| HE ירושלים והסביבה | פיילוט תקין, נספר ב-sitemap-he |

**מימוש:** `DEFERRED_EN_LOCATION_ROUTE_IDS` ב-`paths.ts`; סינון ב-`registry` (view, static params, sitemap); `locationAlternatePaths` ללא זוג ל-jerusalem-area; `isLocationRoutablePath` מחזיר false ל-EN המעוכב.

---

## 2. קריות בעמוד הצפון

- כרטיס **אזור הקריות** עם תיאור מאושר במקטע הגיאוגרפי.
- כותרת מקטע בצפון בלבד: **שירותי שיווק דיגיטלי בערים ובאזורי הצפון**.
- עמוד קריות — breadcrumb קיים: דף הבית › אזורי פעילות › **צפון** › אזור הקריות.

**צילום:** `migration-audit/wave2-pilot-qa/north-region-cities-section.png`

---

## 3. תווית כרטיס ירושלים

- בעמוד האזור: כרטיס **ירושלים** (לא «ירושלים והסביבה»).
- תיקון ממוקד ב-`cityLinkLabel` — ללא שינוי גלובלי ל-`LOCATION_HE.jerusalem.name`.

**צילום:** `migration-audit/wave2-pilot-qa/jerusalem-area-city-card.png`

---

## 4. ניווט — צילומי מסך

| קובץ |
|------|
| `wave2-pilot-qa/nav-desktop-areas-open.png` |
| `wave2-pilot-qa/nav-mobile-areas-open-390.png` |
| `wave2-pilot-qa/nav-mobile-areas-open-360.png` |
| `wave2-pilot-qa/nav-mobile-areas-open-768.png` |

**QA:** `qa-wave2-region-pilot.mjs` — **0 failures** (כולל מובייל 390/360/768, EN nav).

---

## 5. קבצים ששונו

- `web/src/lib/pages/locations/paths.ts`
- `web/src/lib/pages/locations/registry.ts`
- `web/src/lib/pages/locations/pilot/location-pilot-wave2-region-cities.ts`
- `web/src/lib/pages/locations/pilot/location-pilot-wave2-he.ts`
- `web/src/lib/pages/locations/pilot/location-pilot-types.ts`
- `web/src/components/locations/pilot/LocationPilotLandingPage.tsx`
- `web/src/app/globals.css`
- `web/scripts/generate-routable-path-index.mjs`
- `web/scripts/qa-wave2-region-pilot.mjs`
- `web/src/generated/routable-path-index.json` (275 paths)

---

## 6. QA חוזר

- `npm run build` — ✅
- `qa-wave2-region-pilot` @ localhost:3457 — **0 failures**
- wave1 script — כשלונות `north`/`krayot` legacy **צפויים** (כעת wave2)

**Lighthouse / merge / prod:** לפי הנחיה — **לא** בוצע מיזוג או דיפלוי לפרודקשן.

---

## 7. בעיות פתוחות

אין חוסמים ידועים לאחר התיקונים. ממתין ל-push Vercel ואישור סופי.