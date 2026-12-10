/**
 * scripts/ijdrr-figures.mjs — export the IJDRR scenario figures from the app.
 *
 * Drives the real app in a headless browser: opens each scenario state written
 * by ijdrr-scenarios.harness.ts, shows the merged view of all canvases, and
 * uses the canvas menu's own PNG export.
 *
 *   # 1. the states (needs the backend; see the harness header)
 *   SCENARIOS_STATES=/tmp/ijdrr-states npm run harness:ijdrr-scenarios
 *   # 2. the app
 *   npm run dev
 *   # 3. the figures
 *   SCENARIOS_STATES=/tmp/ijdrr-states FIGURES_OUT=/tmp/ijdrr-figures node scripts/ijdrr-figures.mjs
 *
 * Playwright (Apache-2.0) is not a dependency of the app: PLAYWRIGHT names the
 * module to import, and CHROME an installed browser to run.
 */
import { mkdirSync } from "node:fs";

const STATES = process.env.SCENARIOS_STATES ?? "/tmp/ijdrr-states";
const OUT = process.env.FIGURES_OUT ?? "/tmp/ijdrr-figures";
const APP = process.env.APP_URL ?? "http://localhost:3000";
const { default: playwright } = await import(process.env.PLAYWRIGHT ?? "playwright");

/** Scenario state → figure file name in the paper. */
const FIGURES = {
  baseline: "all",
  "strong_earthquake-direct": "Strong_Earthquake",
  "strong_earthquake-propagated": "Strong_Earthquake_Propagated",
  "flood-direct": "Flood",
  "flood-propagated": "Flood_Propagated",
  "flood_water_improvement-propagated": "Flood_Propagated_after_improvement",
  "digital_attack-direct": "Digital_Attack",
  "digital_attack-propagated": "Digital_Attack_Propagated",
  electric_shortage: "electric_Propagated",
  electric_shortage_prioritised: "electric_propagated_prioritized",
};

/**
 * Node ranking (Analysis page) → how to compute it in the open Analysis window.
 * The Shapley run uses the paper's parameters (§4.4).
 */
const RANKINGS = {
  Betweenness: (page) => centrality(page, /^Betweenness/),
  Eigenvector: (page) => centrality(page, /^Eigenvector/),
  Shapley_uniform: shapley,
};

async function centrality(page, metric) {
  await page.getByRole("button", { name: metric }).click();
  await page.getByRole("button", { name: "Node", exact: true }).click();
}

async function shapley(page) {
  await page.getByRole("button", { name: "Model-Based" }).click();
  await page.getByRole("button", { name: /^Shapley Values/ }).click();
  const fields = page.locator('input[type="number"]');
  await fields.nth(0).fill("800"); // permutations M
  await fields.nth(1).fill("3"); // k_max
  await fields.nth(2).fill("600"); // time budget, s
  await page.getByLabel(/^Nodes only/).check();
  // The page draws its seed from Math.random; pin it to the paper's seed 0.
  await page.evaluate(() => {
    window.__random = Math.random;
    Math.random = () => 0;
  });
  await page.getByRole("button", { name: "Compute Shapley Values" }).click();
  await page.getByRole("button", { name: "Cancel" }).waitFor();
  await page.evaluate(() => {
    Math.random = window.__random;
  });
  const exportButton = page.getByRole("button", { name: /^Export Shapley values/ });
  await exportButton.waitFor({ timeout: 600_000 });
  // Kept beside the figure: it must equal the harness:shapley export.
  const download = page.waitForEvent("download");
  await exportButton.click();
  await (await download).saveAs(`${OUT}/shapley.json`);
}

mkdirSync(OUT, { recursive: true });
const browser = await playwright.chromium.launch({ executablePath: process.env.CHROME });
/** ONLY=Flood,Betweenness exports just those figures. */
const only = process.env.ONLY?.split(",");
const jobs = [
  ...Object.entries(FIGURES).map(([state, figure]) => ({ state, figure })),
  ...Object.entries(RANKINGS).map(([figure, rank]) => ({ state: "undisturbed", figure, rank })),
].filter(({ figure }) => !only || only.includes(figure));
for (const { state, figure, rank } of jobs) {
  // A fresh context per figure: no model left over from the previous one.
  const context = await browser.newContext({ viewport: { width: 1700, height: 900 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  // Without the native save dialog the app falls back to a plain download.
  await page.addInitScript(() => delete window.showSaveFilePicker);
  await page.goto(`${APP}/app`, { timeout: 90_000 });
  await page.getByRole("button", { name: /guest/i }).click();
  await page.locator('input[type="file"]').first().setInputFiles(`${STATES}/${state}.json`);
  await page.getByTitle(/Palmanova.*click to rename/).waitFor();
  await page.waitForTimeout(1500);
  await page.getByTitle(/^Global view/).click();
  await page.locator(".react-flow__node").first().waitFor();
  await page.getByTitle(/^Fit the whole network/).click();
  await page.waitForTimeout(2000); // fit-view animation, icons
  if (rank) {
    await page.getByRole("button", { name: "Not now" }).click();
    await page.getByTitle(/^Open Analysis/).click();
    await rank(page);
    await page.waitForTimeout(1500);
    await page.getByTitle("Collapse to title bar").click();
    await page.waitForTimeout(500);
  }
  await page.locator(".react-flow__pane").click({ button: "right", position: { x: 40, y: 400 } });
  await page.getByText("Print style").click();
  const download = page.waitForEvent("download");
  await page.getByText("Download PNG").click();
  await (await download).saveAs(`${OUT}/${figure}.png`);
  process.stdout.write(`${figure}\n`);
  await context.close();
}
await browser.close();
