#!/usr/bin/env node
// Word-count gate for Eureka questionnaire answers.
// Counts words the way portal counters do: trim, split on any whitespace run.
// Usage:
//   node scripts/count-words.mjs <file.md>          checks every ```answer fenced block
//   echo "text" | node scripts/count-words.mjs -     counts stdin
// Exit codes: 0 all blocks within limit, 1 any block over limit, 2 usage/parse error.
// The limit is 150 words per answer. A block can override with ```answer limit=N.

import { readFileSync } from 'node:fs';

const LIMIT_DEFAULT = 150;

function countWords(text) {
  const t = text.trim();
  if (t === '') return 0;
  return t.split(/\s+/).length;
}

function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error('usage: count-words.mjs <file.md|-> ');
    process.exit(2);
  }

  const src = arg === '-' ? readFileSync(0, 'utf8') : readFileSync(arg, 'utf8');

  if (arg === '-') {
    console.log(countWords(src));
    process.exit(0);
  }

  const blockRe = /```answer([^\n]*)\n([\s\S]*?)```/g;
  let m;
  let found = 0;
  let failures = 0;
  while ((m = blockRe.exec(src)) !== null) {
    found += 1;
    const header = m[1].trim();
    const limitMatch = header.match(/limit=(\d+)/);
    const limit = limitMatch ? Number(limitMatch[1]) : LIMIT_DEFAULT;
    const labelMatch = header.match(/label=([\w-]+)/);
    const label = labelMatch ? labelMatch[1] : `block ${found}`;
    const n = countWords(m[2]);
    const ok = n <= limit;
    if (!ok) failures += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${label}: ${n}/${limit} words`);
  }

  if (found === 0) {
    console.error('no ```answer blocks found');
    process.exit(2);
  }
  console.log(`${found - failures}/${found} blocks within limit`);
  process.exit(failures > 0 ? 1 : 0);
}

main();
