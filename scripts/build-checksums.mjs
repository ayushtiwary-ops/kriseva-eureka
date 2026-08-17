#!/usr/bin/env node
// Regenerate CHECKSUMS.sha256 for the governed release artifacts.
// Ported from the KRISEVA ATTEST GIFT City submission hub; mechanism is
// unchanged. The path order is a release contract asserted by
// tests/release-package.test.js.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Placeholder set for now: the pages this hub currently expects to ship.
// The hero artifacts (deck, video, wireframes PDF, and any dataset export)
// get added here before release, once they exist on disk.
export const GOVERNED_ARTIFACTS = [
  'index.html',
  'README.md',
  'docs/CLAIMS_REGISTER.md',
  'products/tas.html',
  'products/evaluator.html',
  'products/attest.html',
  'products/tas-wireframes.html',
  'products/evaluator-wireframes.html',
  'products/proof.html',
  'interactive/six-state-demo.html',
  'interactive/hash-chain.html',
  'deck/index.html',
];

export async function buildChecksums(sourceRoot) {
  const lines = [];
  for (const relativePath of GOVERNED_ARTIFACTS) {
    const content = await readFile(resolve(sourceRoot, relativePath));
    const digest = createHash('sha256').update(content).digest('hex');
    lines.push(`${digest}  ${relativePath}`);
  }
  return `${lines.join('\n')}\n`;
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';

if (invokedPath === fileURLToPath(import.meta.url)) {
  const sourceRoot = resolve(import.meta.dirname, '..');
  const output = resolve(sourceRoot, 'CHECKSUMS.sha256');
  const content = await buildChecksums(sourceRoot);
  await writeFile(output, content, 'utf8');
  process.stdout.write(content);
}
