# Production check follow-up — `3e9fd403-9ef8-4dc2-aea3-f50826f4d5cb` (2026-12-06)

| Area | Observation | Change in PR |
|------|-------------|--------------|
| Wait UX | 90s message blamed “provider” | Neutral `visibilityRunningSlow` copy (no ספק) |
| Public search | Name query `task 40101`, domain query OK (13 items) | `partial: true`, UI “הבדיקה הושלמה באופן חלקי”, split site-linked vs external mentions |
| Backlinks | Task `12060720-…` HTTP/API/task `20000`, log `parse_unavailable` | Numeric string coercion; `provider_empty_index` vs `parse_no_numeric_metrics` in logs with `resultCount`, `rowKeys`, `fieldTypes` |

Organic / OpenAI / credentials / quotas unchanged.