// Fails if any recipes/*/README.md is missing a required heading or has them out of order.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const REQUIRED = ['What it is', 'Use it for', 'The code', 'Reduced motion', 'Frame budget', 'Gotchas'];
const root = new URL('../recipes/', import.meta.url).pathname;
let failed = false;

for (const d of readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory())) {
  const file = join(root, d.name, 'README.md');
  if (!existsSync(file)) {
    console.error(`FAIL ${d.name}: README.md missing`);
    failed = true;
    continue;
  }
  // Ignore headings inside fenced code blocks.
  const text = readFileSync(file, 'utf8').replace(/^```[\s\S]*?^```/gm, '');
  const found = [...text.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]);
  const missing = REQUIRED.filter((h) => !found.includes(h));
  const inOrder = REQUIRED.every((h, i) => found.filter((f) => REQUIRED.includes(f))[i] === h);
  if (missing.length) {
    console.error(`FAIL ${d.name}: missing ${missing.map((h) => `"## ${h}"`).join(', ')}`);
    failed = true;
  } else if (!inOrder) {
    console.error(`FAIL ${d.name}: headings out of order (found: ${found.join(' | ')})`);
    failed = true;
  } else {
    console.log(`ok   ${d.name}`);
  }
}
process.exit(failed ? 1 : 0);
