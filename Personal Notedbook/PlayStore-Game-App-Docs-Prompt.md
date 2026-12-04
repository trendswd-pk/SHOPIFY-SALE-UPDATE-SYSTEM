# Play Store Game / App — Docs & Portfolio Setup Prompt

> **Kaise use karein:** Is file ka **CONFIG** pehle bharo, phir **MASTER PROMPT** Cursor me **Play Store game/app repo** par paste karo.  
> Order: **Phase 1 → 2 → 3 → 4 → 5 → 6**.  
> Web SaaS / Shopify theme ke liye yeh file **mat** use karo →  
> `Portfolio-Project-Setup-Prompt.md` / `Shopify-Theme-Portfolio-Setup-Prompt.md`.

**Yeh prompt kis liye hai:**
```text
Sirf Google Play Store games / Android apps (native, Unity, Flutter, Capacitor, etc.).
Goal: Play Console ke liye ready legal + store docs, professional GitHub Documentation/,
portfolio demo-mode/demo.json, root README.md — captures se linked.

⚠️ FULL web Demo Mode twin app MAT banao (alag Next clone etc.).
   demo-mode/ = JSON metadata ONLY (portfolio Live Demo / Play Store buttons).
   Future me kisi app ka WebView / light web shell banaye to bhi yahi demo-mode/
   structure kaam aayega — abhi se folder + demo.json rakhna best practice hai.
```

**Short Urdu flow:**
```text
1) demo-mode/demo.json (+ short README) — play_store_url + type (mobile-app / game)
2) Documentation/ — Privacy Policy, store listing copy, how-to-play, data safety notes, FAQ
3) Play Store / device captures → Documentation/images/ (canonical)
4) Guides me ./images/ se link; SCREENSHOT-INDEX.md
5) .cursor/rules/ — CHANGELOG + version discipline
6) Root README.md — professional + curated screenshots + Play Store link
```

---

## CONFIG — pehle yeh values bharo (paste se pehle)

```text
PRODUCT_NAME       = My Puzzle Game
APP_SLUG           = my-puzzle-game
PACKAGE_NAME       = com.trendswd.mypuzzlegame
CATEGORY_TYPE      = mobile-app
# Optional second listing on portfolio (array OK in demo.json):
# CATEGORY_TYPE      = mobile-app
# or multi: use JSON array ["mobile-app"] / ["mobile-app","game"] when supported

VERSION_NAME       = 1.0.0
VERSION_CODE       = 1
RELEASE_DATE       = 2026-11-30

# Google Play listing (required for portfolio Play Store button once live)
PLAY_STORE_URL     = https://play.google.com/store/apps/details?id=com.trendswd.mypuzzlegame

# Optional web / WebView shell later (empty OK for pure Play games)
LIVE_DEMO_URL      =

# Legal / contact (Privacy Policy & store forms)
DEVELOPER_NAME     = Trends WD
CONTACT_EMAIL      = info@trendswd.com
SUPPORT_EMAIL      = info@trendswd.com
WEBSITE_URL        = https://www.trendswd.com
PRIVACY_EFFECTIVE  = 2026-11-30

# Content / audience (Play Console helpers — fill honestly)
TARGET_AUDIENCE    = Everyone
# e.g. Everyone | Teen | Mature — match real Content Rating questionnaire
CONTAINS_ADS       = no
IN_APP_PURCHASES   = no
COLLECTS_PERSONAL_DATA = no
# If yes: list what (email, ads ID, crash logs, etc.) in CONFIG notes below

DEMO_FOLDER        = demo-mode
DOCS_FOLDER        = Documentation
SCREENSHOT_DIR     = Documentation/images

# Trends WD brand (docs / README only — do not invent logos)
BRAND_LOGO_URL     = https://www.trendswd.com/logo.png
BRAND_FAVICON_URL  = https://www.trendswd.com/favicon.png
```

`CATEGORY_TYPE` for Trends WD portfolio:
- `mobile-app` → `/our-projects/mobile-apps` (default for Play games/apps)
- Optional future: `game` / `games` if you add that category on the portfolio site
- Multi-category example in JSON: `"type": ["mobile-app"]` or `["mobile-app","web-app"]` if a WebView shell ships later

---

## MASTER PROMPT (yahan se copy karo → Cursor)

You are preparing this **Google Play Store game / Android app** repository for:

1. **Play Console readiness** (privacy, data safety wording, store listing text, support docs)
2. **Trends WD portfolio** (`demo-mode/demo.json` → Play Store button + optional live URL)
3. **Professional GitHub documentation** (client/player-facing English + maintainer CHANGELOG)

Work in **strict phase order**. Do not skip. Do not build a separate twin web Demo Mode app.

**Quality bar (non-negotiable):**
- Clear professional English (Play users + reviewers + portfolio clients).
- No jokes, Hinglish-as-primary, lorem ipsum, or “WIP dump” in public docs.
- Never invent legal claims. If a fact is unknown, write an honest placeholder + TODO for the human (in `demo-mode/README.md` or a maintainer note — not scary unfinished text on the Privacy Policy home).
- Never put signing keys, keystore passwords, service account JSON, or API secrets in docs or `demo.json`.

Use CONFIG values:

| Key | Value |
|-----|--------|
| Product | `{{PRODUCT_NAME}}` |
| Slug | `{{APP_SLUG}}` |
| Package | `{{PACKAGE_NAME}}` |
| Category | `{{CATEGORY_TYPE}}` |
| Version name | `{{VERSION_NAME}}` |
| Version code | `{{VERSION_CODE}}` |
| Play Store URL | `{{PLAY_STORE_URL}}` |
| Live / WebView URL | `{{LIVE_DEMO_URL}}` (may be empty) |
| Docs | `{{DOCS_FOLDER}}` |
| Screenshots | `{{SCREENSHOT_DIR}}` |
| Demo metadata | `{{DEMO_FOLDER}}` |

---

# GLOBAL — Play Store + portfolio rules

### What this repo MUST contain after the pipeline
```text
demo-mode/
├── demo.json              # portfolio metadata (REQUIRED)
└── README.md              # short maintainer notes

Documentation/
├── index.md
├── README.md
├── APP-VERSION.md
├── CHANGELOG.md
├── version.json
├── privacy-policy.md      # REQUIRED for Play
├── data-safety.md         # Data Safety / declarations helper (REQUIRED)
├── store-listing.md       # Short + full description, feature list (REQUIRED)
├── how-to-play.md         # or getting-started for utility apps
├── support-faq.md
├── _meta/navigation.json
└── images/                # canonical PNGs from Play / device captures
    ├── SCREENSHOT-INDEX.md
    └── (phone / tablet / feature graphics as available)

README.md                  # root — professional overview + Play link + docs links
```

### HARD — `demo-mode/` is JSON only
- **Do** create `demo-mode/demo.json` + short `demo-mode/README.md`.
- **Do not** scaffold a Next/React/Streamlit twin app under `demo-mode/`.
- Pure Play games usually have **no** in-app web Demo Mode — that is OK.
- Keep `demo-mode/` anyway so Trends WD portfolio can read `play_store_url` / `type`, and so a future **WebView / light web shell** can reuse the same folder without restructuring.

### Screenshots rule
1. Canonical images live only in `Documentation/images/`.
2. Guides link as `![Alt](./images/filename.png)`.
3. Prefer real **Play Console / device / emulator captures** of the game UI (phone portrait first).
4. Do not invent filenames. Maintain `Documentation/images/SCREENSHOT-INDEX.md`.
5. If Play feature graphic / icon files exist in the repo (`store/`, `fastlane/metadata/`, `play/`, etc.), copy or reference them into docs where useful — do not claim they are in-game screenshots.

### Legal honesty
- Privacy Policy must match **real** data collection (`{{COLLECTS_PERSONAL_DATA}}`, ads, IAP, analytics, crash tools).
- If the game uses AdMob / Unity Ads / Firebase / Play Games Services / analytics, say so clearly and list data categories.
- If the game collects **nothing** personal, say that plainly — still publish a Privacy Policy (Play expects a URL/page).

---

# PHASE 1 — Portfolio `demo-mode/` (JSON only)

### Goal
Wire Trends WD portfolio metadata without building a web twin.

### Create
```text
demo-mode/
├── demo.json
└── README.md
```

### `demo.json` (REQUIRED)

Minimum:

```json
{
  "live_demo_url": "{{LIVE_DEMO_URL}}",
  "play_store_url": "{{PLAY_STORE_URL}}",
  "type": "{{CATEGORY_TYPE}}"
}
```

Recommended for games/apps (SEO fields + Play):

```json
{
  "live_demo_url": "{{LIVE_DEMO_URL}}",
  "play_store_url": "{{PLAY_STORE_URL}}",
  "type": "mobile-app",
  "title": "{{PRODUCT_NAME}}",
  "architectureType": "Google Play Game",
  "techStack": ["Android"],
  "summary": "One-line player-facing summary.",
  "outcome": "Available on Google Play — install and play.",
  "featured": false
}
```

If the same product will also appear under another portfolio category later (e.g. WebView shell):

```json
"type": ["mobile-app", "web-app"]
```

Rules:
- Empty `live_demo_url` → `""` until a web/WebView URL exists (common for pure games).
- Empty / placeholder Play URL → `""` + TODO in `demo-mode/README.md` only; never invent a fake Play link.
- **No passwords / keystores / service accounts in JSON.**
- `architectureType` examples: `Google Play Game`, `Android Utility App`, `Capacitor Play App`.

### `demo-mode/README.md`
- What this folder is (portfolio metadata only)
- How to update `play_store_url` after publish
- Note: no twin demo app; future WebView can still use this folder

### Phase 1 acceptance
- [ ] `demo-mode/demo.json` valid
- [ ] `play_store_url` real or empty with TODO
- [ ] No twin web app under `demo-mode/`
- [ ] Print JSON + paths

**Continue.**

---

# PHASE 2 — Documentation skeleton + version

### Goal
Create the docs tree so Play + portfolio docs have a home.

### Create structure
```text
Documentation/
├── index.md
├── README.md
├── APP-VERSION.md
├── CHANGELOG.md
├── version.json
├── privacy-policy.md          # stub OK — filled Phase 4
├── data-safety.md             # stub OK
├── store-listing.md           # stub OK
├── how-to-play.md             # or 00-getting-started.md for non-games
├── support-faq.md
├── _meta/
│   └── navigation.json
└── images/
    └── .gitkeep
```

### `version.json`
```json
{
  "name": "{{PRODUCT_NAME}}",
  "version": "{{VERSION_NAME}}",
  "versionCode": {{VERSION_CODE}},
  "package": "{{PACKAGE_NAME}}",
  "released": "{{RELEASE_DATE}}"
}
```

### `CHANGELOG.md`
- Start with `## [{{VERSION_NAME}}] — {{RELEASE_DATE}}`
- Client-readable bullets (Added / Changed / Fixed)

### `_meta/navigation.json`
List every planned guide (privacy, data-safety, store-listing, how-to-play, FAQ, index).

### Phase 2 acceptance
- [ ] Folder tree exists
- [ ] Version fields consistent
- [ ] Print file list

**Continue.**

---

# PHASE 3 — Captures → `Documentation/images/`

### Goal
Collect **real** UI captures for documentation and README (Play Store style screenshots).

### Sources (use what exists)
1. Files already prepared for Play Console (phone screenshots, feature graphic, icon)
2. Emulator / device screenshots of core gameplay or main screens
3. Optional tablet captures if available

### Tasks
1. Copy/normalize PNGs into `Documentation/images/` with clear names:
   ```text
   01-home.png
   02-gameplay.png
   03-levels.png
   04-settings.png
   05-results.png
   10-feature-graphic.png   (optional)
   icon.png                 (optional)
   ```
2. Write `Documentation/images/SCREENSHOT-INDEX.md`:
   - datetime, source (Play Console export / device / emulator)
   - table: `# | file | screen | notes`
3. Do **not** fabricate fake gameplay art and call it a screenshot.
4. If zero captures exist yet: create the index with “needed” rows and keep docs placeholders — do not invent binary images.

### Phase 3 acceptance
- [ ] `Documentation/images/` has real PNGs **or** a clear needed list
- [ ] `SCREENSHOT-INDEX.md` complete
- [ ] Print count + re-capture advice

**Continue.**

---

# PHASE 4 — Full professional docs (Play + players)

### Goal
Write **complete** documentation. This is the main deliverable for Play Store / GitHub / portfolio.

### A) `privacy-policy.md` (REQUIRED)
Must include:
1. Who we are (`{{DEVELOPER_NAME}}`, contact `{{CONTACT_EMAIL}}`)
2. Effective date `{{PRIVACY_EFFECTIVE}}`
3. What the app is (`{{PRODUCT_NAME}}`, package `{{PACKAGE_NAME}}`)
4. Data collected / not collected (match `{{COLLECTS_PERSONAL_DATA}}`, ads, IAP, analytics, crash reporting)
5. How data is used (if any)
6. Third parties (Ad networks, Firebase, Play Games, etc.) — only if true
7. Children / family policy if relevant to `{{TARGET_AUDIENCE}}`
8. Data retention & security (honest, short)
9. User choices (OS permissions, opt-out where applicable)
10. Contact for privacy requests
11. Policy updates

Tone: calm legal-readable English — not a lawyer dump, not a joke.

### B) `data-safety.md` (REQUIRED)
A maintainer + Play Console helper page that maps to Data Safety form answers:
- Data collected? yes/no + categories
- Data shared? yes/no
- Security practices (e.g. data encrypted in transit — only if true)
- Collection required vs optional
- Link to full Privacy Policy

### C) `store-listing.md` (REQUIRED)
Play Console listing draft:
- App name
- Short description (≤ 80 characters guidance)
- Full description (benefit-led, keyword-light, honest)
- Top features (bullets)
- Category / tags suggestion
- What’s new (from CHANGELOG)
- Support email / website
- Privacy Policy link note (path or future hosted URL)
- Screenshots checklist (which `./images/` files to upload)

### D) `how-to-play.md` (games) or `00-getting-started.md` (utility apps)
- Install from Play Store (link when `play_store_url` set)
- First launch
- Core loop / main features with screenshots
- Settings / permissions explained simply
- Offline vs online behavior if relevant

### E) `support-faq.md`
- Install / update issues
- Progress / save data (if any)
- Ads / purchases (if any)
- Contact support

### F) `index.md`
- Product blurb
- Version table from `version.json`
- **Play Store** link from `demo.json`
- **Live / Web** link only if `live_demo_url` non-empty
- Full docs index + ASCII app/map of screens
- Embed 2–4 best screenshots

### G) Sync
- Navigation includes every guide
- Version strings match across APP-VERSION / version.json / CHANGELOG / index
- All images use `./images/...`

### Phase 4 acceptance
- [ ] Privacy Policy complete and honest
- [ ] Data Safety helper complete
- [ ] Store listing draft complete
- [ ] How-to-play / getting-started with screenshots or clear placeholders
- [ ] FAQ + index + nav synced
- [ ] Professional English throughout

**Continue.**

---

# PHASE 5 — Cursor rules (permanent discipline)

### Goal
Install `.cursor/rules/` so future edits keep CHANGELOG + version + Play docs accurate.

Create `.cursor/rules/playstore-product.mdc` (`alwaysApply: true`) covering:
1. Update `Documentation/CHANGELOG.md` on meaningful changes
2. Sync version files (`version.json`, APP-VERSION, navigation, index, changelog heading)
3. Patch bump policy (same day append; new day / shippable → patch; features → minor)
4. If UI screens change → refresh `Documentation/images/` + SCREENSHOT-INDEX + guide links
5. Never invent `play_store_url` / `live_demo_url`
6. Keep `demo-mode/` JSON-only (no twin web app)
7. Privacy / Data Safety must stay truthful when ads/analytics/IAP change
8. Root README stays aligned with docs + Play link

Optional: `AGENTS.md` pointer at repo root.

### Phase 5 acceptance
- [ ] Rules file exists
- [ ] Mentions Play Store URL, privacy honesty, demo-mode JSON-only
- [ ] Print paths

**Continue.**

---

# PHASE 6 — Root `README.md`

### Goal
Professional GitHub front page for the game/app.

### Structure
```markdown
# {{PRODUCT_NAME}}

One sentence: what players/users get.

![Gameplay](Documentation/images/02-gameplay.png)

## Overview
…
## Features
…
## Screenshots
… (3–6 from Documentation/images/)
## Get the app
- Google Play: link from demo-mode/demo.json → play_store_url
- Web / WebView: only if live_demo_url set
## Documentation
- Link Documentation/index.md
- Privacy Policy link
## Tech
Short accurate stack
## Version
From Documentation/version.json
```

### Rules
- No secrets, no fake Play links, no meme copy
- Prefer existing docs screenshots only
- Append CHANGELOG bullet for README update if needed

### Phase 6 acceptance
- [ ] README professional
- [ ] Play Store section correct
- [ ] Images verified to exist
- [ ] Print paths used

---

# FINAL OUTPUT

Print one summary:

1. **demo-mode:** `demo.json` (type, play_store_url, live_demo_url status) — confirm JSON-only
2. **Play docs:** privacy-policy, data-safety, store-listing status
3. **Player docs:** how-to-play / getting-started + FAQ
4. **Screenshots:** count + SCREENSHOT-INDEX
5. **Rules + README:** paths
6. **Human next steps:**
   - Publish / update Play listing → paste real `play_store_url` into `demo-mode/demo.json`
   - Host Privacy Policy URL for Play Console (GitHub Pages / trendswd.com page / raw docs — human chooses)
   - Add GitHub topic `mobile-app` (or `game` if used)
   - If WebView ships later: set `live_demo_url` + optionally `"type": ["mobile-app","web-app"]`
   - Ensure repo has `demo-mode/` + `Documentation/` for Trends WD portfolio sync

---

# Implementation order (never reverse)

1. Scan repo: package name, existing store assets, ads/analytics SDKs, current README  
2. **Phase 1** — `demo-mode/demo.json` (+ README)  
3. **Phase 2** — Documentation skeleton + version  
4. **Phase 3** — Captures → `Documentation/images/`  
5. **Phase 4** — Privacy + Data Safety + Store listing + how-to + FAQ + index  
6. **Phase 5** — `.cursor/rules/`  
7. **Phase 6** — Root README  
8. Final summary  

END OF MASTER PROMPT

---

## After Play publish — URL set (short paste)

```text
Update demo-mode/demo.json:
- set "play_store_url" to: {{PASTE_PLAY_STORE_URL_HERE}}
- keep type / title / other fields unless I say otherwise
- live_demo_url stays "" unless we have a WebView URL
Update Documentation/index.md, store-listing.md, and root README.md Play links.
Append CHANGELOG (today) + bump patch + sync version files per rules.
Show final demo.json and Play Store sections.
```

---

## Follow-ups

### Privacy / ads / IAP changed
```text
Update Documentation/privacy-policy.md and data-safety.md to match the real SDKs and data practices.
Keep tone professional and honest. Sync store-listing if needed. CHANGELOG + version per rules.
```

### New screenshots
```text
Replace/add PNGs under Documentation/images/, update SCREENSHOT-INDEX.md,
wire guides with ./images/ only, refresh README gallery. CHANGELOG if docs changed.
```

### WebView shell added later
```text
Do NOT create a twin app under demo-mode/.
Set live_demo_url to the WebView URL.
Optionally set "type": ["mobile-app","web-app"].
Add a short Documentation guide for the web shell. Update README + CHANGELOG.
```

---

## One-liner (Urdu/Hinglish)

```text
Is Play Store game/app repo me docs pipeline chalao (order lock):
1) demo-mode/demo.json ONLY — play_store_url + type=mobile-app (live_demo_url empty OK)
   + twin web Demo Mode MAT banao; folder rakho future WebView ke liye
2) Documentation/ skeleton + version
3) Play/device captures → Documentation/images/ + SCREENSHOT-INDEX
4) Privacy Policy + Data Safety + Store listing + How to play + FAQ — professional English
5) .cursor/rules/ — CHANGELOG + version
6) Root README — Play link + screenshots
CONFIG pehle bharo. Full rules: Personal Notedbook/PlayStore-Game-App-Docs-Prompt.md
```
