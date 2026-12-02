# Visibility report clarity — mock acceptance (Express / Jerusalem)

Reference scenario: **express-hovalot.co.il**, service area **ירושלים**, demo env  
`SITE_CHECK_DEMO_SCENARIO=express_hovalot` + `BUSINESS_VISIBILITY_DEMO_SCENARIO=express_clarity`  
`SEARCH_VISIBILITY_DEMO_SCENARIO=express_hovalot`

## Tracking file vs live SERP (gap note)

The open gap is between **two phrases that were checked both in the live visibility report and in the tracking spreadsheet**, not two duplicate rows of the same string:

1. **שירותי הובלה בירושלים**
2. **חברת הובלות בירושלים**

Until we have the **original provider response** from that live run, the reason for any rank mismatch is **not yet verified** (date, location granularity, URL variant, or parser diff remain hypotheses only).

Mock acceptance verifies what we send and show — **never** spreadsheet numbers as live UI:

| Sent in API (mock) | Value |
|---|---|
| Phrases | User-confirmed list (often 2–3 unique strings) |
| Location label | `ירושלים, ישראל` when city confirmed |
| Language label | עברית (not `he`) |
| Device | mobile |

**Provider response comparison:** With `dataforseo` live, compare organic domain match and position to the tracking file. In mock-only acceptance, **no row from the spreadsheet is shown as live rank** — only provider/mock rows drive the UI.

**Comparison status:** Side-by-side with the tracking file waits on a stored provider payload from the live run; without it we only document the two phrases above and mark the gap **unexplained**.

## Acceptance scenarios (mock)

1. **Confirm screen** — recap name, area, phrases; generic-name warning when name matches a phrase.
2. **Running** — main + ETA copy with spinner.
3. **Google** — business activity vs search location; organic + Google AI on one line; עברית label.
4. **OpenAI** — discovery vs brand sections; markdown stripped; weak brand → not verified.
5. **Partial** — one AI answer missing (`express_clarity` q2).
6. **Quota** — daily limit message + manual check button appends URL/phrases to lead.

Screenshots: `PR35_visibility_*_he_mobile.png` (QA script `scripts/qa-visibility-report-clarity.mjs`).