// Fails when a composition in src/root.tsx has no output name in render-all.mjs,
// because render:all would skip it.
import {readFileSync} from 'node:fs';

const ids = [...readFileSync('src/root.tsx', 'utf8').matchAll(/<Composition\s[^>]*?\bid="([^"]+)"/g)].map((m) => m[1]);
const map = readFileSync('scripts/render-all.mjs', 'utf8').match(/const FILE = \{([\s\S]*?)\n\};/)?.[1] ?? '';
const mapped = new Set([...map.matchAll(/^\s*(\w+):/gm)].map((m) => m[1]));
const missing = ids.filter((id) => !mapped.has(id));

if (!ids.length) {
  console.error('Found no <Composition id="..."> in src/root.tsx.');
  process.exit(1);
}
if (missing.length) {
  console.error(`No FILE entry in scripts/render-all.mjs for: ${missing.join(', ')}`);
  process.exit(1);
}
console.log('render:all covers every composition.');
