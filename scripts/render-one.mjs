// Renders a single composition without rendering everything else.
// Usage: npm run render:one -- <CompositionId> [out/file.mp4]
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const [id, outArg] = process.argv.slice(2);
if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) {
  console.error('Usage: npm run render:one -- <CompositionId> [out/file.mp4]');
  process.exit(2);
}

const kebab = id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const out = outArg ?? `out/${kebab}.mp4`;
mkdirSync(dirname(out), {recursive: true});

console.log(`>> Rendering ${id} to ${out} ...`);
execFileSync(
  'npx',
  ['remotion', 'render', 'src/index.ts', id, out, '--codec=h264', '--crf=20'],
  {stdio: 'inherit'},
);
console.log(`<< Done: ${out}`);
