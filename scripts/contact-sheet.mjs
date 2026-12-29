// Renders stills at several frames and tiles them into one contact sheet,
// so a whole video can be eyeballed before a full render.
// Usage: npm run contact-sheet -- <CompositionId> [--frames=30,150,300] [--duration=900]
// With --duration=<totalFrames>, six frames are picked evenly inside the composition.
// Without it, default frames suit a long video; pass --frames for short compositions.
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const framesArg = args.find((a) => a.startsWith('--frames='));
const durationArg = args.find((a) => a.startsWith('--duration='));
if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) {
  console.error('Usage: npm run contact-sheet -- <CompositionId> [--frames=30,150,300] [--duration=900]');
  process.exit(2);
}
const duration = durationArg ? Number(durationArg.slice('--duration='.length)) : NaN;
if (durationArg && (!Number.isInteger(duration) || duration < 2)) {
  console.error('--duration must be the composition length in frames, for example --duration=900.');
  process.exit(2);
}
const defaultFrames = Number.isInteger(duration)
  ? [0.04, 0.22, 0.4, 0.58, 0.76, 0.94].map((p) => Math.min(duration - 1, Math.max(0, Math.round(duration * p))))
  : [30, 150, 300, 450, 600, 750];
const frames = [...new Set((framesArg ? framesArg.slice('--frames='.length).split(',').map((f) => Number(f.trim())) : defaultFrames)
  .filter((f) => Number.isInteger(f) && f >= 0 && (!Number.isInteger(duration) || f < duration)))];
if (frames.length === 0) {
  console.error('No valid frames given.');
  process.exit(2);
}

mkdirSync('out/contact', {recursive: true});
const stills = frames.map((frame) => {
  const file = `out/contact/${id}-${frame}.png`;
  console.log(`>> Still ${id} frame ${frame} to ${file} ...`);
  try {
    execFileSync('npx', ['remotion', 'still', 'src/index.ts', id, file, `--frame=${frame}`], {stdio: 'inherit'});
  } catch {
    console.error(`Still failed at frame ${frame}. If the composition is shorter, pass --duration=<totalFrames> or explicit --frames inside its duration.`);
    process.exit(1);
  }
  return file;
});

const sheet = `out/contact/${id}-sheet.png`;
const cols = Math.min(3, stills.length);
const rows = Math.ceil(stills.length / cols);
const inputs = stills.flatMap((f) => ['-i', f]);
const scaled = stills.map((_, i) => `[${i}:v]scale=360:640[s${i}]`).join(';');
const rowStacks = [];
for (let r = 0; r < rows; r++) {
  const cells = stills.slice(r * cols, (r + 1) * cols).map((_, i) => `[s${r * cols + i}]`).join('');
  rowStacks.push(`${cells}hstack=inputs=${Math.min(cols, stills.length - r * cols)}[row${r}]`);
}
const filter = rows === 1
  ? `${scaled};${rowStacks[0].replace('[row0]', '[out]')}`
  : `${scaled};${rowStacks.join(';')};${rowStacks.map((_, r) => `[row${r}]`).join('')}vstack=inputs=${rows}[out]`;

const tile = spawnSync('ffmpeg', ['-y', ...inputs, '-filter_complex', filter, '-map', '[out]', sheet], {encoding: 'utf8'});
if (tile.error || tile.status !== 0) {
  console.error(`Stills are in out/contact/, but tiling failed (is ffmpeg installed?). ${(tile.stderr ?? '').trim().split('\n').pop() ?? ''}`);
  process.exit(1);
}
console.log(`<< Contact sheet: ${sheet} (${stills.length} frames)`);
