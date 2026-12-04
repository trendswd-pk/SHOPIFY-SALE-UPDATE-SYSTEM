# Screenshot index

| Field | Value |
|-------|--------|
| Last capture | — (pending) |
| Base URL | `http://localhost:3000` (override with `DOCS_URL`) |
| Entry method | Guest Demo button (preferred) |
| PNG count | 0 |

## Captures

| # | file | route | what | notes |
|---|------|-------|------|-------|
| — | — | — | — | Run `npm run screenshots` after the main app login + Demo Mode exist |

## Re-run

```bash
# Terminal A — start main app
npm run dev

# Terminal B — capture (guest Demo path)
DOCS_URL=http://localhost:3000 node scripts/capture-docs.js
```
