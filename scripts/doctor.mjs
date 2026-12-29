// Setup check: verifies the tools this repo needs and prints fix commands.
// Required items fail the check. Optional items only warn, because a render
// can still work without TTS, transcription, or Git LFS.
// Usage: npm run doctor
import {spawnSync} from 'node:child_process';

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, {encoding: 'utf8'});
  return {ok: !r.error && r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim()};
};

let failures = 0;
let warnings = 0;
const report = (level, name, detail, fix) => {
  const mark = level === 'ok' ? 'ok  ' : level === 'warn' ? 'warn' : 'FAIL';
  console.log(`[${mark}] ${name}${detail ? `: ${detail}` : ''}`);
  if (level !== 'ok' && fix) console.log(`       fix: ${fix}`);
  if (level === 'fail') failures++;
  if (level === 'warn') warnings++;
};

// Node (required, >= 22 to match CI and .nvmrc)
const nodeMajor = Number(process.versions.node.split('.')[0]);
report(
  nodeMajor >= 22 ? 'ok' : 'fail',
  'node',
  `v${process.versions.node}`,
  'install Node 22 (for example: nvm install 22 && nvm use 22)',
);

// Python (required for scripts/tts.py and scripts/transcribe.py)
const python = ['python3', 'python'].find((cmd) => run(cmd, ['--version']).ok);
const pythonVersion = python ? run(python, ['-c', 'import sys; print(".".join(map(str, sys.version_info[:3])))']).out : '';
const [pyMajor, pyMinor] = pythonVersion.split('.').map(Number);
const pythonOk = Boolean(python) && (pyMajor > 3 || (pyMajor === 3 && pyMinor >= 10));
report(
  pythonOk ? 'ok' : 'fail',
  'python',
  python ? `Python ${pythonVersion}` : 'not found',
  'install Python 3.10+ and make sure python3 is on PATH',
);

// Python packages (optional: only the voice pipeline needs them)
for (const [mod, label] of [['edge_tts', 'edge-tts'], ['faster_whisper', 'faster-whisper']]) {
  const version = python ? run(python, ['-c', `import ${mod}; print(getattr(${mod}, "__version__", "installed"))`]) : {ok: false, out: ''};
  const ok = version.ok;
  report(
    ok ? 'ok' : 'warn',
    label,
    ok ? version.out : 'not importable (voice pipeline only)',
    'python3 -m pip install -r requirements.txt',
  );
}

// ffmpeg and ffprobe (required for render, TTS, SFX, and audio checks)
for (const tool of ['ffmpeg', 'ffprobe']) {
  const r = run(tool, ['-version']);
  report(
    r.ok ? 'ok' : 'fail',
    tool,
    r.ok ? r.out.split('\n')[0] : 'not found',
    'install ffmpeg (macOS: brew install ffmpeg, Debian/Ubuntu: sudo apt install ffmpeg)',
  );
}

// git-lfs (optional: only needed to pull or commit final MP4 renders)
const lfs = run('git', ['lfs', 'version']);
report(
  lfs.ok ? 'ok' : 'warn',
  'git-lfs',
  lfs.ok ? lfs.out.split('\n')[0] : 'not found (render delivery only)',
  'install git-lfs, then run: git lfs install',
);

console.log('');
if (failures) {
  console.log(`Doctor: ${failures} required item(s) missing, ${warnings} warning(s). Fix the FAIL lines first.`);
  process.exit(1);
}
console.log(`Doctor: all required tools present (${warnings} warning(s)).`);
