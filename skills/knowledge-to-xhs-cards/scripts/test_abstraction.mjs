#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const scriptRoot = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(scriptRoot, '..');
const scaffold = path.join(scriptRoot, 'scaffold_deck.py');
const validator = path.join(scriptRoot, 'validate_deck.mjs');
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'xhs-skill-abstraction-'));
const deck = path.join(temporaryRoot, 'database-index');
const forbidden = [
  /\bA0\b/i,
  /OpenEvolve/i,
  /AlphaEvolve/i,
  /进化搜索/,
  /search-landscape-imagev2/i,
  /openevolve-loop-imagev2/i,
];

try {
  const result = spawnSync('python3', [scaffold, '--output', deck, '--topic', '数据库索引如何减少磁盘访问'], {
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, `scaffold failed:\n${result.stderr || result.stdout}`);

  for (const relative of ['index.html', 'teaching-brief.json', 'page-spec.json', 'asset-manifest.json', 'caption.md', 'REFERENCES.md', 'STATUS.md']) {
    const content = fs.readFileSync(path.join(deck, relative), 'utf8');
    for (const pattern of forbidden) assert.doesNotMatch(content, pattern, `${relative} leaked example content: ${pattern}`);
  }
  const assetDir = path.join(deck, 'assets');
  const copiedRasters = fs.existsSync(assetDir)
    ? fs.readdirSync(assetDir).filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
    : [];
  assert.deepEqual(copiedRasters, [], 'generic scaffold must not copy example raster assets');
  assert.ok(!fs.existsSync(path.join(deck, 'output')), 'generic scaffold must not copy rendered output');
  const validation = spawnSync('node', [validator, deck], { encoding: 'utf8' });
  assert.equal(validation.status, 0, `draft validator failed:\n${validation.stderr || validation.stdout}`);
  assert.match(validation.stdout, /DRAFT TEMPLATE/, 'fresh scaffold must be explicitly recognized as a draft');
  console.log('Abstraction contract passed: fresh 数据库索引 scaffold contains no A0 course content or example assets.');
} finally {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
