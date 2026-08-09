#!/usr/bin/env node
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');
const requiredFiles = ['index.html', 'teaching-brief.json', 'page-spec.json', 'asset-manifest.json', 'caption.md', 'REFERENCES.md'];
for (const file of requiredFiles) assert.ok(fs.existsSync(path.join(root, file)), `Missing required deck file: ${file}`);

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  } catch (error) {
    throw new Error(`Invalid JSON in ${file}: ${error.message}`);
  }
}

function nonEmpty(value, label) {
  assert.equal(typeof value, 'string', `${label} must be a string`);
  assert.ok(value.trim().length > 0, `${label} must not be empty`);
}

function imageTags(source) {
  return [...source.matchAll(/<img\b[^>]*>/g)].map((match) => {
    const tag = match[0];
    const src = tag.match(/\bsrc=["']([^"']+)["']/i)?.[1] || '';
    const pageId = tag.match(/\bdata-ai-visual-page=["']([^"']+)["']/i)?.[1] || '';
    return { tag, src, pageId };
  });
}

const brief = readJson('teaching-brief.json');
const spec = readJson('page-spec.json');
const assetManifest = readJson('asset-manifest.json');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const caption = fs.readFileSync(path.join(root, 'caption.md'), 'utf8');
const references = fs.readFileSync(path.join(root, 'REFERENCES.md'), 'utf8');

assert.equal(brief.schema_version, 1, 'teaching-brief.json schema_version must be 1');
assert.equal(spec.schema_version, 1, 'page-spec.json schema_version must be 1');
assert.equal(assetManifest.schema_version, 1, 'asset-manifest.json schema_version must be 1');
assert.ok([6, 7].includes(spec.page_count), 'page_count must be 6 or 7');
assert.equal(spec.pages.length, spec.page_count, 'pages must match page_count');

const isDraft = brief.status === 'draft' || spec.status === 'draft' || assetManifest.status === 'draft';
if (isDraft) {
  assert.equal(brief.status, 'draft', 'draft decks must mark teaching brief as draft');
  assert.equal(spec.status, 'draft', 'draft decks must mark page spec as draft');
  assert.ok(fs.existsSync(path.join(root, 'STATUS.md')), 'draft deck must include STATUS.md');
  console.log(`DRAFT TEMPLATE: ${root} has ${spec.page_count} placeholder pages and is intentionally not publish-ready.`);
  process.exit(0);
}

for (const field of ['topic', 'reader', 'core_question', 'promise', 'scope_boundary', 'evidence_boundary']) nonEmpty(brief[field], `brief.${field}`);
assert.ok(Array.isArray(brief.core_concepts) && brief.core_concepts.length >= 3 && brief.core_concepts.length <= 6,
  'brief.core_concepts must contain 3–6 indispensable concepts');
assert.ok(Array.isArray(brief.misconceptions) && brief.misconceptions.length >= 1,
  'brief.misconceptions must contain at least one likely misunderstanding');
assert.ok(Array.isArray(brief.narrative_chain) && brief.narrative_chain.length >= spec.page_count,
  'brief.narrative_chain must cover the page sequence');
assert.ok(Array.isArray(brief.sources) && brief.sources.some((source) => source.kind === 'primary'),
  'brief.sources must include at least one primary source');

const sourceIds = new Set();
for (const source of brief.sources) {
  nonEmpty(source.id, 'source.id');
  nonEmpty(source.title, `source.${source.id}.title`);
  nonEmpty(source.url, `source.${source.id}.url`);
  assert.ok(/^https:\/\//.test(source.url), `source.${source.id}.url must be https`);
  assert.ok(references.includes(source.url), `REFERENCES.md must include ${source.id}`);
  sourceIds.add(source.id);
}

const pageIds = new Set();
for (const page of spec.pages) {
  nonEmpty(page.id, 'page.id');
  nonEmpty(page.html_id, `page.${page.id}.html_id`);
  nonEmpty(page.question, `page.${page.id}.question`);
  nonEmpty(page.conclusion, `page.${page.id}.conclusion`);
  nonEmpty(page.visual_structure, `page.${page.id}.visual_structure`);
  nonEmpty(page.memory_anchor, `page.${page.id}.memory_anchor`);
  nonEmpty(page.boundary_statement, `page.${page.id}.boundary_statement`);
  nonEmpty(page.bridge_to_next, `page.${page.id}.bridge_to_next`);
  assert.ok(['terrain', 'components', 'comparison', 'causal-loop', 'hierarchy', 'decision', 'evidence-loop'].includes(page.visual_structure),
    `page.${page.id}.visual_structure is not a supported relation`);
  assert.ok(!pageIds.has(page.id), `duplicate page id: ${page.id}`);
  pageIds.add(page.id);
  assert.ok(html.includes(`id="${page.html_id}"`), `index.html is missing ${page.html_id}`);
  assert.ok(Array.isArray(page.source_ids) && page.source_ids.length >= 1, `page.${page.id} must cite at least one source`);
  for (const sourceId of page.source_ids) assert.ok(sourceIds.has(sourceId), `page.${page.id} cites unknown source: ${sourceId}`);

  const ai = page.ai_visual;
  assert.ok(ai && typeof ai === 'object' && !Array.isArray(ai), `page.${page.id}.ai_visual must be an object`);
  assert.equal(ai.required, true, `page.${page.id}.ai_visual.required must be true for published pages`);
  for (const field of ['asset_file', 'role', 'subject', 'spatial_relation', 'overlay_plan', 'generation_prompt']) {
    nonEmpty(ai[field], `page.${page.id}.ai_visual.${field}`);
  }
  assert.ok(Array.isArray(ai.safe_text_zones) && ai.safe_text_zones.length >= 2,
    `page.${page.id}.ai_visual.safe_text_zones must name at least two zones`);
  assert.ok(Array.isArray(ai.avoid) && ai.avoid.length >= 3,
    `page.${page.id}.ai_visual.avoid must contain generation exclusions`);
}

assert.equal((html.match(/class="poster xhs(?: [^"]+)?"/g) || []).length, spec.page_count,
  'index.html poster count must match page_count');
const anchorCount = (html.match(/class="memory-anchor"/g) || []).length + (html.match(/data-memory-anchor="true"/g) || []).length;
assert.ok(anchorCount >= spec.page_count, 'each page needs one memory anchor');
assert.ok(!/<img[^>]+src=["']https?:\/\//.test(html), 'final deck cannot depend on remote image URLs');

const manifestByFile = new Map();
const manifestByPageId = new Map();
for (const asset of assetManifest.assets || []) {
  nonEmpty(asset.page_id, 'asset.page_id');
  nonEmpty(asset.file, 'asset.file');
  nonEmpty(asset.role, `asset.${asset.file}.role`);
  nonEmpty(asset.model_or_provenance, `asset.${asset.file}.model_or_provenance`);
  nonEmpty(asset.prompt, `asset.${asset.file}.prompt`);
  nonEmpty(asset.crop, `asset.${asset.file}.crop`);
  assert.match(asset.sha256 || '', /^[a-f0-9]{64}$/i, `asset.${asset.file}.sha256 must be a SHA-256 hash`);
  assert.ok(!manifestByFile.has(asset.file), `duplicate asset file: ${asset.file}`);
  assert.ok(!manifestByPageId.has(asset.page_id), `multiple selected main visuals for page: ${asset.page_id}`);
  const assetPath = path.join(root, asset.file);
  assert.ok(fs.existsSync(assetPath), `asset file is missing: ${asset.file}`);
  const actualHash = crypto.createHash('sha256').update(fs.readFileSync(assetPath)).digest('hex');
  assert.equal(actualHash, asset.sha256, `asset hash changed: ${asset.file}`);
  manifestByFile.set(asset.file, asset);
  manifestByPageId.set(asset.page_id, asset);
}
assert.ok(assetManifest.assets?.length >= spec.page_count,
  'published deck needs one selected raster main visual per page');
const htmlImages = imageTags(html).filter(({ src }) => src);
for (const { src: imageFile } of htmlImages) {
  assert.ok(manifestByFile.has(imageFile), `raster image is missing from asset-manifest.json: ${imageFile}`);
}
for (const page of spec.pages) {
  const ai = page.ai_visual;
  const asset = manifestByFile.get(ai.asset_file);
  assert.ok(asset, `page.${page.id} main visual is absent from asset-manifest.json`);
  assert.equal(asset.page_id, page.id, `manifest page_id mismatch for ${ai.asset_file}`);
  assert.equal(asset.role, ai.role, `manifest role mismatch for page.${page.id}`);
  assert.equal(asset.prompt, ai.generation_prompt, `manifest prompt mismatch for page.${page.id}`);
  assert.ok(htmlImages.some(({ src, pageId }) => src === ai.asset_file && pageId === page.id),
    `index.html must place ${ai.asset_file} with data-ai-visual-page="${page.id}"`);
}

assert.match(caption, /^---\n[\s\S]*?title:\s*["'][^"']+["']/m, 'caption.md needs a frontmatter title');
const tagBlock = caption.match(/tags:\n((?:\s+-\s+.+\n?)+)/);
assert.ok(tagBlock && tagBlock[1].split('\n').filter(Boolean).length >= 4, 'caption.md needs 4–8 tags');
const captionBody = caption.replace(/^---[\s\S]*?---\s*/, '').trim();
assert.ok(captionBody.length >= 180, 'caption body is too thin to stand alone');
assert.ok(!/我终于|我的天|不是.{0,12}而是/.test(captionBody), 'caption voice violates the knowledge-note contract');

console.log(`Deck contract passed: ${spec.page_count} pages, ${brief.core_concepts.length} core concepts, ${assetManifest.assets.length} raster assets.`);
