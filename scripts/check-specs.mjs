#!/usr/bin/env node
// Structural coherence check (linked-intent-dev skill, "Coherence verification"):
//   1. every @spec annotation in src/ cites an ID that exists in a spec file;
//   2. every spec marked [x] has at least one test citing it;
//   3. no spec marked [x] is cited by nothing at all.
// Exits 1 when any check fails. Declared under "## LID Tooling" in AGENTS.md.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || (name.startsWith('.') && !dir.includes('.github'))) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

// Specs: "- [x] **PREFIX-NNN**: ..." lines in docs/intent/*/*-specs.md
const specs = new Map(); // id -> { implemented, file }
for (const file of walk(join(root, 'docs/intent')).filter((f) => f.endsWith('-specs.md'))) {
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^- \[([ xD])\] \*\*([A-Z]+(?:-[A-Z]+)*-\d+)\*\*/);
    if (m) specs.set(m[2], { implemented: m[1] === 'x', file: relative(root, file) });
  }
}

// Annotations: "@spec ID, ID" in code, tests, browser tests, deploy code and the workflow.
const cited = new Map(); // id -> Set of files
const citedByTests = new Map();
const roots = ['src', 'deploy', 'e2e', 'scripts', '.github/workflows', 'sst.config.ts', 'vite.config.ts'].map((p) => join(root, p));
const files = roots.flatMap((p) => (statSync(p, { throwIfNoEntry: false })?.isDirectory() ? walk(p) : statSync(p, { throwIfNoEntry: false }) ? [p] : []));
for (const file of files) {
  if (!/\.(ts|tsx|mjs|js|yml|yaml)$/.test(file)) continue;
  if (file.endsWith('check-specs.mjs')) continue; // this script's own comments are not citations
  const text = readFileSync(file, 'utf8');
  const isTest = /\.(test|spec)\.(ts|tsx)$/.test(file);
  // an annotation ends with its line, so a following line that starts with "-" is not an id
  for (const m of text.matchAll(/@spec[ \t]+([A-Z0-9, \t-]+)/g)) {
    for (const id of m[1].split(',').map((s) => s.trim()).filter(Boolean)) {
      (cited.get(id) ?? cited.set(id, new Set()).get(id)).add(relative(root, file));
      if (isTest) (citedByTests.get(id) ?? citedByTests.set(id, new Set()).get(id)).add(relative(root, file));
    }
  }
}

const problems = [];
for (const [id, files] of cited) {
  if (!specs.has(id)) problems.push(`unknown spec ${id} cited in ${[...files].join(', ')}`);
}
for (const [id, { implemented, file }] of specs) {
  if (implemented && !citedByTests.has(id)) problems.push(`${id} is marked implemented in ${file} but no test cites it`);
  if (implemented && !cited.has(id)) problems.push(`${id} is marked implemented in ${file} but nothing cites it`);
}

const implemented = [...specs.values()].filter((s) => s.implemented).length;
console.log(`${specs.size} specs, ${implemented} implemented, ${cited.size} cited from src`);
if (problems.length) {
  for (const p of problems) console.error(`  ✗ ${p}`);
  process.exit(1);
}
console.log('coherence check passed');
