#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] || '.');
const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'index.html');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function loadPlaywright() {
  const roots = [process.env.PLAYWRIGHT_MODULE_ROOT, root, skillRoot, process.cwd()].filter(Boolean);
  for (const moduleRoot of roots) {
    try {
      const requireFromRoot = createRequire(path.join(path.resolve(moduleRoot), '__skill_require__.cjs'));
      return requireFromRoot('playwright');
    } catch (_) {
      // Continue discovery.
    }
  }
  throw new Error('Playwright was not found. Install it in the deck project or set PLAYWRIGHT_MODULE_ROOT to a project directory containing node_modules/playwright.');
}

if (!fs.existsSync(source)) throw new Error(`Missing deck HTML: ${source}`);
const pageSpec = JSON.parse(fs.readFileSync(path.join(root, 'page-spec.json'), 'utf8'));
if (pageSpec.status === 'draft') throw new Error('Refusing layout QA for a draft deck. Complete page-spec.json and replace the V8 reference content first.');
if (!fs.existsSync(chrome)) throw new Error(`Chrome was not found at ${chrome}; set CHROME_PATH explicitly.`);
const { chromium } = loadPlaywright();
const browser = await chromium.launch({ executablePath: chrome, headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(source).href, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  const report = await page.evaluate(() => {
    const tolerance = 1;
    const visible = (element) => {
      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || 1) > 0;
    };
    const posters = [...document.querySelectorAll('.poster.xhs')];
    return posters.map((poster) => {
      const posterRect = poster.getBoundingClientRect();
      const content = poster.querySelector('.content');
      const images = [...poster.querySelectorAll('img')].map((img) => ({
        src: img.getAttribute('src'),
        loaded: img.complete && img.naturalWidth > 0,
      }));
      const elementsOutside = [...poster.querySelectorAll('h1,h2,h3,p,span,b,code,text')]
        .filter((element) => visible(element) && element.textContent.trim())
        .map((element) => ({ text: element.textContent.trim().slice(0, 48), rect: element.getBoundingClientRect() }))
        .filter(({ rect }) => rect.left < posterRect.left - tolerance || rect.right > posterRect.right + tolerance || rect.top < posterRect.top - tolerance || rect.bottom > posterRect.bottom + tolerance)
        .map(({ text }) => text);
      const shortFinalLines = [];
      const walker = document.createTreeWalker(poster, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()];
        if (rects.length > 1 && rects.at(-1).width > 0 && rects.at(-1).width < 48) {
          shortFinalLines.push(node.nodeValue.trim().slice(-16));
        }
      }
      return {
        id: poster.id,
        width: Math.round(posterRect.width),
        height: Math.round(posterRect.height),
        content_scroll_height: content.scrollHeight,
        content_client_height: content.clientHeight,
        images,
        elements_outside: elementsOutside,
        short_final_lines: shortFinalLines,
      };
    });
  });

  assert.ok(report.length >= 6 && report.length <= 7, `Expected 6–7 posters; found ${report.length}`);
  for (const item of report) {
    assert.equal(item.width, 1080, `${item.id} width must remain 1080px`);
    assert.equal(item.height, 1440, `${item.id} height must remain 1440px`);
    assert.ok(item.content_scroll_height <= item.content_client_height, `${item.id} content overflows its canvas`);
    assert.ok(item.images.every((image) => image.loaded), `${item.id} has a failed image load`);
    assert.deepEqual(item.elements_outside, [], `${item.id} has text outside its canvas: ${item.elements_outside.join(' | ')}`);
    assert.deepEqual(item.short_final_lines, [], `${item.id} has isolated short final line(s): ${item.short_final_lines.join(' | ')}`);
  }
  const qa = {
    status: 'passed',
    checked_at: new Date().toISOString(),
    canvas: { width: 1080, height: 1440 },
    pages: report,
  };
  fs.writeFileSync(path.join(root, 'qa-report.json'), JSON.stringify(qa, null, 2) + '\n');
  console.table(report.map(({ id, content_scroll_height, content_client_height, images }) => ({
    id,
    content: `${content_scroll_height}/${content_client_height}`,
    images: images.length,
  })));
  console.log(`Browser layout QA passed; wrote ${path.join(root, 'qa-report.json')}`);
} finally {
  await browser.close();
}
