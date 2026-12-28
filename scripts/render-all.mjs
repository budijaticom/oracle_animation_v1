import {execSync} from 'node:child_process';

/**
 * Renders every registered composition to out/<file>.mp4.
 * Usage: npm run render:all
 *
 * `remotion compositions --quiet` prints only the ids (space-separated on one
 * line) — the default table output is NOT valid JSON. Ids map to output
 * filenames explicitly: several tracked renders don't follow the
 * lowercased-id convention (vecdb.mp4, ai-replace.mp4, …). A composition
 * missing from the map is skipped with a warning instead of writing a
 * duplicate stray file.
 */

// composition id → out/ filename (without extension).
// Keep in sync with the tracked renders in out/; add new compositions here.
const FILE = {
  Intro: 'intro',
  HowMLWorks: 'howmlworks',
  WhyAgentsSmarter: 'why-agents-smarter',
  ToonLab: 'toonlab',
  AiReplace: 'ai-replace',
  Ghosts: 'ghosts',
  AiMistake: 'aimistake',
  VectorDb: 'vecdb',
  TakutGelap: 'takutgelap',
  KucingNyawa: 'kucingnyawa',
};

const ids = execSync('npx remotion compositions src/index.ts --quiet', {encoding: 'utf8'})
  .trim()
  .split(/\s+/)
  .filter(Boolean);

if (ids.length === 0) {
  console.error('No compositions found. Did you export <Composition> from src/root.tsx?');
  process.exit(1);
}

let rendered = 0;
for (const id of ids) {
  const file = FILE[id];
  if (!file) {
    console.warn(`!! Skipping ${id}: no id→filename entry in scripts/render-all.mjs`);
    continue;
  }
  console.log(`\n>> Rendering ${id} → out/${file}.mp4 ...`);
  execSync(
    `npx remotion render src/index.ts ${id} out/${file}.mp4 --codec=h264 --crf=20`,
    {stdio: 'inherit'},
  );
  console.log(`<< Done: out/${file}.mp4`);
  rendered++;
}

console.log(`\n${rendered}/${ids.length} composition(s) rendered to out/`);
