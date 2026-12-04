# Shopify Sale Update System

Manage and apply Shopify sale updates from one place — built for store operators who need clear, controlled rollouts.

## Overview

Shopify Sale Update System helps teams review, schedule, and apply sale changes without guesswork. The product ships with an in-app **Demo Mode** so visitors can explore the full workflow on the same deployed app — no signup required.

## Features

- Central place to review and apply Shopify sale updates
- In-app Demo Mode with professional sample data (guest session)
- Client documentation under `Documentation/` for onboarding and portfolio publishing

## Screenshots

Screenshots will appear here after Demo Mode is wired into the main app UI and Playwright capture is run (`npm run screenshots`). Images are stored only under `Documentation/images/`.

## Demo & downloads

- **Enter Demo Mode:** open the app → login page → click **Enter Demo Mode** (no username/password)
- **Live URL:** deploy pending — set `live_demo_url` in `demo-mode/demo.json` to the main public URL after go-live
- Maintainer notes: `demo-mode/README.md` (feature flag `NEXT_PUBLIC_DEMO_MODE`)

## Documentation

- Start here: [`Documentation/index.md`](Documentation/index.md)
- Version: [`Documentation/APP-VERSION.md`](Documentation/APP-VERSION.md)
- Changelog: [`Documentation/CHANGELOG.md`](Documentation/CHANGELOG.md)

Full guides and screenshots live under `Documentation/`.

## Tech stack

| Layer | Notes |
|-------|--------|
| App | Main product (scaffold next — Demo Mode helpers ready in `lib/demo/`) |
| Demo metadata | `demo-mode/demo.json` (portfolio Live Demo button) |
| Docs | Markdown under `Documentation/` |
| Screenshots | Playwright via `scripts/capture-docs.js` |

## Getting started

1. Scaffold / run the main web app in this repo (same deploy as Live Demo).
2. Wire the login-page **Enter Demo Mode** button to `lib/demo/session.ts`.
3. Enable with `NEXT_PUBLIC_DEMO_MODE=true` until public go-live.
4. Capture docs screenshots: `npm install -D playwright && npx playwright install chromium && npm run screenshots`

## Version

**1.0.0** (2026-12-04) — see [`Documentation/version.json`](Documentation/version.json) and [`Documentation/CHANGELOG.md`](Documentation/CHANGELOG.md).

---

*Trends WD portfolio pipeline: in-app Demo Mode + `demo-mode/demo.json` + `Documentation/`.*
