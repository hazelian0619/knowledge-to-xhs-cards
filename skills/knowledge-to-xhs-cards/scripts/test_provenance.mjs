#!/usr/bin/env node

/**
 * Reject a known non-portable upstream background asset from first-party skill
 * resources. Runtime dependencies under node_modules are intentionally ignored.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bannedNames = new Set(['magazine-bg-webgl.js']);
const bannedHashes = new Set(['bd446bda0ce32e3e420499ba017631eedd1c226bac39e498b1c49ac40090fe17']);
const scanRoots = ['assets', 'examples'];
const findings = [];

function walk(directory) {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (name !== 'node_modules') walk(path);
      continue;
    }
    const hash = createHash('sha256').update(readFileSync(path)).digest('hex');
    if (bannedNames.has(name) || bannedHashes.has(hash)) findings.push(relative(root, path));
  }
}

for (const scanRoot of scanRoots) {
  const path = join(root, scanRoot);
  if (existsSync(path)) walk(path);
}

if (findings.length) {
  console.error(`Non-portable upstream asset detected:\n${findings.map((file) => `- ${file}`).join('\n')}`);
  process.exit(1);
}

console.log('Provenance check passed: no known non-portable upstream background asset in first-party resources.');
