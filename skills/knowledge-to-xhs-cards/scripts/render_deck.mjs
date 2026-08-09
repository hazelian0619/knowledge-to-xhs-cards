#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] || '.');
const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'index.html');
const output = path.join(root, 'output');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function loadPlaywright() {
  const roots = [process.env.PLAYWRIGHT_MODULE_ROOT, root, skillRoot, process.cwd()].filter(Boolean);
  for (const moduleRoot of roots) {
    try {
      const requireFromRoot = createRequire(path.join(path.resolve(moduleRoot), '__skill_require__.cjs'));
      return requireFromRoot('playwright');
    } catch (_) {
      // Try the next caller-provided or project-local module root.
    }
  }
  throw new Error('Playwright was not found. Install it in the deck project or set PLAYWRIGHT_MODULE_ROOT to a project directory containing node_modules/playwright.');
}

if (!fs.existsSync(source)) throw new Error(`Missing deck HTML: ${source}`);
const pageSpec = JSON.parse(fs.readFileSync(path.join(root, 'page-spec.json'), 'utf8'));
if (pageSpec.status === 'draft') throw new Error('Refusing to render a draft deck. Complete page-spec.json and replace the V8 reference content first.');
if (!fs.existsSync(chrome)) throw new Error(`Chrome was not found at ${chrome}; set CHROME_PATH explicitly.`);
const { chromium } = loadPlaywright();
const browser = await chromium.launch({ executablePath: chrome, headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(source).href, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(250);
  const ids = await page.locator('.poster.xhs').evaluateAll((nodes) => nodes.map((node) => node.id));
  if (ids.length < 6 || ids.length > 7) throw new Error(`Expected 6–7 posters, found ${ids.length}.`);
  fs.mkdirSync(output, { recursive: true });
  for (const [index, id] of ids.entries()) {
    const file = `${String(index + 1).padStart(2, '0')}.png`;
    await page.locator(`#${id}`).screenshot({ path: path.join(output, file), type: 'png' });
  }
  console.log(`Rendered ${ids.length} PNGs to ${output}`);
} finally {
  await browser.close();
}
