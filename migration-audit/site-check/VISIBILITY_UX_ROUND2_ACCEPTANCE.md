# Visibility check UX — round 2 acceptance (mock only)

## Scenarios

| Scenario | What we check |
|----------|----------------|
| Express (demo scan) | Mixed title → business name **אקספרס הובלות**, ירושלים activity, separate search location |
| AI card (`express_clarity`) | Truncated list teaser dropped; sources as **למקור** buttons; no encoded URL in body |
| Quota 429 | Confirm form keeps phrases; manual-check CTA; lead form copy + mock `POST /api/contact/` |

## QA

```bash
# Dev on :3055 with mock env (see script header)
node scripts/qa-visibility-ux-round2.mjs
```

Screenshots: `migration-audit/site-check/PR36_visibility_*.png`