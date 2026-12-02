# Visibility report clarity — mock acceptance (Express / Jerusalem)

Reference scenario: **express-hovalot.co.il**, service area **ירושלים**, demo env  
`SITE_CHECK_DEMO_SCENARIO=express_hovalot` + `BUSINESS_VISIBILITY_DEMO_SCENARIO=express_clarity`  
`SEARCH_VISIBILITY_DEMO_SCENARIO=express_hovalot`

## Tracking file vs live SERP (gap note)

Production ranking spreadsheets may list **two rows with identical phrases** for Express (e.g. duplicate “הובלות בירושלים”). In mock acceptance we verify:

| Sent in API (mock) | Value |
|---|---|
| Phrases | User-confirmed list (often 2–3 unique strings) |
| Location label | `ירושלים, ישראל` when city confirmed |
| Language label | עברית (not `he`) |
| Device | mobile |

**Provider response comparison:** With `dataforseo` live, compare organic domain match and position to the tracking file. In mock-only acceptance, **no row from the spreadsheet is shown as live rank** — only provider/mock rows drive the UI.

**Duplicate phrase gap:** If tracking shows two identical phrases with different positions, the product does not yet explain which crawl differed (date, location granularity, or URL variant). Status: **unexplained until a logged provider payload is available.**

## Acceptance scenarios (mock)

1. **Confirm screen** — recap name, area, phrases; generic-name warning when name matches a phrase.
2. **Running** — main + ETA copy with spinner.
3. **Google** — business activity vs search location; organic + Google AI on one line; עברית label.
4. **OpenAI** — discovery vs brand sections; markdown stripped; weak brand → not verified.
5. **Partial** — one AI answer missing (`express_clarity` q2).
6. **Quota** — daily limit message + manual check button appends URL/phrases to lead.

Screenshots: `PR33_visibility_*_he_mobile.png` (captured in QA script output folder).