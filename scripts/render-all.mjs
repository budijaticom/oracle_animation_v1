import {execSync} from 'node:child_process';

/**
 * Renders every registered composition to out/<id>.mp4.
 * Usage: npm run render:all
 */

const listJson = execSync('npx remotion compositions src/index.ts', {encoding: 'utf8'});
const compositions = JSON.parse(listJson);

if (!Array.isArray(compositions) || compositions.length === 0) {
  console.error('No compositions found. Did you export <Composition> from src/index.tsx?');
  process.exit(1);
}

for (const comp of compositions) {
  const seconds = (comp.durationInFrames / comp.fps).toFixed(1);
  console.log(`\n>> Rendering ${comp.id} (${comp.width}x${comp.height}, ${seconds}s)...`);
  execSync(
    `npx remotion render src/index.ts ${comp.id} out/${comp.id.toLowerCase()}.mp4 --codec=h264 --crf=20`,
    {stdio: 'inherit'},
  );
  console.log(`<< Done: out/${comp.id.toLowerCase()}.mp4`);
}

console.log(`\nAll ${compositions.length} composition(s) rendered to out/`);
