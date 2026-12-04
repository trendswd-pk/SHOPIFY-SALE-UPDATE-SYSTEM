# Demo Mode (portfolio metadata)

This folder is **portfolio JSON only**. Do **not** put a twin Next/React app here.

## Product

- **Name:** Shopify Sale Update System
- **Slug:** `shopify-sale-update-system`
- **Category (`type`):** `web-app`

## How Demo Mode works (main product)

Demo Mode lives **inside the main app** (same deploy / same routes):

1. Open the app login page.
2. Click **Enter Demo Mode** (below the login form) — no username/password.
3. A guest session starts (`demo:shopify-sale-update-system:session`).
4. A **Demo Mode** banner stays visible while the guest session is active.
5. Writes use the isolated demo store / mocks — never production DB or paid APIs.

Helpers (wire when the main app exists):

- `lib/demo/session.ts` — start / exit guest session
- `lib/demo/store.ts` — isolated demo CRUD
- `lib/demo/seed.ts` — professional fictional seed data

## Feature flag

Until go-live, gate the Demo button with:

```bash
NEXT_PUBLIC_DEMO_MODE=true
```

When the main product is public, enable the button for visitors and set `live_demo_url` in `demo.json` to that **same** public URL.

## `demo.json`

| Field | Status |
|-------|--------|
| `live_demo_url` | Empty until main product is deployed |
| `play_store_url` | Empty (no Android app yet) |
| `type` | `web-app` |

**Never** put passwords in `demo.json`.
