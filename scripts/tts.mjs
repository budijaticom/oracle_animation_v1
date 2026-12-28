import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';

/**
 * tts.mjs — npm wrapper around scripts/tts.py (voice a script with edge-tts).
 *
 * Usage:
 *   node scripts/tts.mjs --name kucing --file src/videos/voice/kucing.txt \
 *       --voice id-ID-GadisNeural --rate=+20% --gap 0.5
 *
 * Writes public/narration/<name>/narration.mp3 + narration.json
 * Requires python3, edge-tts, ffmpeg, ffprobe on PATH.
 */

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node scripts/tts.mjs --name <name> --file <script.txt> [--voice <voice>] [--gap 0.5] [--lang en]');
  process.exit(args.length === 0 ? 1 : 0);
}

const r = spawnSync('python3', [resolve('scripts/tts.py'), ...args], {stdio: 'inherit'});
process.exit(r.status ?? 1);
