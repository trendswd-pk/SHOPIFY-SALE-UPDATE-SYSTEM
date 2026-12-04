# Documentation (maintainers)

Trends WD portfolio docs pipeline for **Shopify Sale Update System**.

## Order

1. **Demo Mode** inside the main product + `demo-mode/demo.json`
2. **This folder** — skeleton → full guides
3. **Playwright** → `Documentation/images/` + `SCREENSHOT-INDEX.md`
4. **Client guides** — link screenshots as `./images/...` only
5. **`.cursor/rules/`** — changelog + version on every meaningful change
6. **Root `README.md`** — professional overview; embed key images from `images/`

## Rules

- Canonical screenshots: `Documentation/images/` only
- No twin app under `demo-mode/`
- No passwords in `demo.json`
- Client-facing English only in guides

## Screenshots still needed

Full UI capture after the main product login page and core routes exist. Re-run:

```bash
npm run screenshots
```
