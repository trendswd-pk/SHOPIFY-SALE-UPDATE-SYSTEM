#!/usr/bin/env node
/**
 * Phase 3 — Playwright screenshots → Documentation/images/
 * Capture against the MAIN app in Demo Mode (guest Demo button).
 * Fill in real selectors once the login page and routes exist.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "Documentation", "images");
const INDEX = path.join(OUT_DIR, "SCREENSHOT-INDEX.md");
const BASE_URL = process.env.DOCS_URL || "http://localhost:3000";

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  let chromium;
  try {
    ({ chromium } = require("playwright"));
  } catch {
    console.error(
      "Playwright is not installed. From repo root:\n" +
        "  npm install -D playwright && npx playwright install chromium"
    );
    process.exit(1);
  }

  // Wait for app
  const maxWaitMs = 60_000;
  const start = Date.now();
  let ready = false;
  while (Date.now() - start < maxWaitMs) {
    try {
      const res = await fetch(BASE_URL, { method: "GET" });
      if (res.ok || res.status === 404 || res.status === 401) {
        ready = true;
        break;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (!ready) {
    console.error(
      `App not reachable at ${BASE_URL}. Start the main app (npm run dev), then re-run.`
    );
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const saved = [];

  async function shot(name, note) {
    const file = path.join(OUT_DIR, name);
    await page.screenshot({ path: file, fullPage: false });
    saved.push({ file: name, note });
    console.log("saved", name, note || "");
  }

  try {
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    // TODO: replace with real login-page selectors for this product
    const demoButton = page
      .getByRole("button", { name: /enter demo mode|try demo/i })
      .or(page.getByText(/enter demo mode|try demo/i));

    if ((await demoButton.count()) === 0) {
      console.error(
        "Demo Mode button not found on the login page.\n" +
          "Wire “Enter Demo Mode” below the login form, then re-run capture."
      );
      await shot("01-login.png", "login (Demo button missing — fix UI)");
      await browser.close();
      writeIndex(saved, "partial — Demo button missing");
      process.exit(1);
    }

    await shot("01-login.png", "login + Enter Demo Mode");
    await demoButton.first().click();
    await page.waitForLoadState("networkidle");
    await shot("02-dashboard.png", "home after guest Demo entry");

    // Mobile subset
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    const demoMobile = page
      .getByRole("button", { name: /enter demo mode|try demo/i })
      .or(page.getByText(/enter demo mode|try demo/i));
    if ((await demoMobile.count()) > 0) {
      await demoMobile.first().click();
      await page.waitForLoadState("networkidle");
      await shot("18-mobile-dashboard.png", "mobile home after Demo");
    }

    writeIndex(saved, "guest Demo button");
    console.log(`Done. ${saved.length} PNG(s) → ${OUT_DIR}`);
  } finally {
    await browser.close();
  }
}

function writeIndex(saved, entryMethod) {
  const rows = saved
    .map((s, i) => `| ${i + 1} | ${s.file} | (see app) | ${s.note} | |`)
    .join("\n");
  const md = `# Screenshot index

| Field | Value |
|-------|--------|
| Last capture | ${new Date().toISOString()} |
| Base URL | \`${BASE_URL}\` |
| Entry method | ${entryMethod} |
| PNG count | ${saved.length} |

## Captures

| # | file | route | what | notes |
|---|------|-------|------|-------|
${rows || "| — | — | — | — | none |"}

## Re-run

\`\`\`bash
DOCS_URL=${BASE_URL} node scripts/capture-docs.js
\`\`\`
`;
  fs.writeFileSync(INDEX, md, "utf8");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
