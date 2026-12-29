// Checks a rendered MP4 for long static stretches.
//
// Samples one frame per second, downscales to grayscale, and measures the
// mean absolute difference between consecutive samples. Captions alone can
// create some difference, so treat this as a smoke alarm, not proof of good
// motion. Pair it with the contact sheet and a visual check.
//
// Usage:
//   npm run check:motion -- out/<file>.mp4
//   npm run check:motion -- out/<file>.mp4 --strict
//   npm run check:motion -- out/<file>.mp4 --threshold=0.006 --max-static=4
//
// Default: warn on static stretches over 3s, fail over 6s.
// --strict: fail on static stretches over --max-static (default 3s).
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const strict = args.includes('--strict');
const thresholdArg = args.find((a) => a.startsWith('--threshold='));
const maxStaticArg = args.find((a) => a.startsWith('--max-static='));
const threshold = thresholdArg ? Number(thresholdArg.split('=')[1]) : 0.004;
const maxStatic = maxStaticArg ? Number(maxStaticArg.split('=')[1]) : 3;

if (!file || !existsSync(file)) {
  console.error('Usage: npm run check:motion -- out/<file>.mp4 [--strict] [--threshold=0.004] [--max-static=3]');
  process.exit(2);
}
if (!Number.isFinite(threshold) || threshold <= 0 || !Number.isFinite(maxStatic) || maxStatic <= 0) {
  console.error('check:motion: --threshold and --max-static must be positive numbers.');
  process.exit(2);
}

const head = readFileSync(file, {encoding: 'utf8', flag: 'r'}).slice(0, 64);
if (head.startsWith('version https://git-lfs.github.com/spec/v1')) {
  console.error(`check:motion: ${file} is a Git LFS pointer, not the video. Run git lfs pull first.`);
  process.exit(2);
}

const W = 90;
const H = 160;
const frameBytes = W * H;
const result = spawnSync(
  'ffmpeg',
  [
    '-v', 'error',
    '-i', file,
    '-vf', `fps=1,scale=${W}:${H},format=gray`,
    '-f', 'rawvideo',
    '-',
  ],
  {maxBuffer: 1024 * 1024 * 64},
);

if (result.error) {
  console.error(`check:motion: could not run ffmpeg: ${result.error.message}`);
  process.exit(2);
}
if (result.status !== 0) {
  console.error(`check:motion: ffmpeg failed for ${file}`);
  if (result.stderr?.length) console.error(result.stderr.toString().trim());
  process.exit(2);
}

const frames = Math.floor(result.stdout.length / frameBytes);
if (frames < 2) {
  console.error(`check:motion: only ${frames} sampled frame(s) in ${file}; need a video of at least 2 seconds.`);
  process.exit(2);
}

const diffs = [];
for (let i = 1; i < frames; i++) {
  let total = 0;
  const a = (i - 1) * frameBytes;
  const b = i * frameBytes;
  for (let p = 0; p < frameBytes; p++) {
    total += Math.abs(result.stdout[a + p] - result.stdout[b + p]);
  }
  diffs.push(total / frameBytes / 255);
}

// A run of k low diffs means about k + 1 seconds with no visible change.
const segments = [];
let runStart = -1;
for (let i = 0; i <= diffs.length; i++) {
  const low = i < diffs.length && diffs[i] < threshold;
  if (low && runStart === -1) runStart = i;
  if (!low && runStart !== -1) {
    segments.push({start: runStart, seconds: i - runStart + 1});
    runStart = -1;
  }
}

const longest = segments.reduce((max, s) => Math.max(max, s.seconds), 0);
const mean = diffs.reduce((sum, d) => sum + d, 0) / diffs.length;
const moving = diffs.filter((d) => d >= threshold).length;

console.log(
  `check:motion ${file}: ${frames}s sampled, mean frame diff ${mean.toFixed(4)}, ` +
  `${moving}/${diffs.length} seconds moving, longest static stretch ${longest}s ` +
  `(threshold ${threshold}).`,
);

for (const s of segments.filter((seg) => seg.seconds > maxStatic)) {
  console.log(`  static stretch: about ${s.seconds}s starting near ${s.start}s`);
}

const failLimit = strict ? maxStatic : Math.max(6, maxStatic);
if (longest > failLimit) {
  console.error(
    `check:motion: FAIL, static stretch of ${longest}s exceeds ${failLimit}s. ` +
    'Add a camera move, character blocking, transition, or focus change. ' +
    'See the motion plan rules in AGENTS.md.',
  );
  process.exit(1);
}
if (longest > maxStatic) {
  console.log(
    `check:motion: WARN, static stretch of ${longest}s exceeds ${maxStatic}s. ` +
    'Keep it only if the stillness is a deliberate payoff hold.',
  );
} else {
  console.log('check:motion: OK, no long static stretch found.');
}
