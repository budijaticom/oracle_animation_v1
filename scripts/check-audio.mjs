// Reports duration, streams, loudness, and silence warnings for a media file.
// Target for finished videos: about -16 LUFS integrated, true peak <= -1 dBFS.
// Usage: npm run check:audio -- out/<file>.mp4 [--strict]
// --strict fails final files outside -20 to -12 LUFS or above -1 dBFS true peak.
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';

const strict = process.argv.includes('--strict');
const file = process.argv.slice(2).find((a) => a !== '--strict');
if (!file || !existsSync(file)) {
  console.error('Usage: npm run check:audio -- <file.mp4|file.mp3|file.wav> [--strict]');
  process.exit(2);
}

const probe = spawnSync(
  'ffprobe',
  ['-v', 'error', '-show_entries', 'format=duration,size', '-show_entries',
   'stream=codec_type,codec_name,width,height,sample_rate,channels', '-of', 'json', file],
  {encoding: 'utf8'},
);
if (probe.error || probe.status !== 0) {
  console.error('ffprobe failed. Is ffmpeg installed? Run: npm run doctor');
  process.exit(1);
}
const info = JSON.parse(probe.stdout);
const streams = info.streams ?? [];
const audio = streams.find((s) => s.codec_type === 'audio');
const video = streams.find((s) => s.codec_type === 'video');
console.log(`file: ${file}`);
console.log(`duration: ${Number(info.format?.duration ?? 0).toFixed(2)}s, size: ${info.format?.size ?? '?'} bytes`);
if (video) console.log(`video: ${video.codec_name} ${video.width}x${video.height}`);
if (!audio) {
  console.error('FAIL: no audio stream. A finished video should not be silent.');
  process.exit(1);
}
console.log(`audio: ${audio.codec_name} ${audio.sample_rate}Hz ${audio.channels}ch`);

// Integrated loudness and true peak via loudnorm analysis (no re-encode).
const loud = spawnSync(
  'ffmpeg',
  ['-i', file, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
  {encoding: 'utf8'},
);
const match = `${loud.stderr ?? ''}`.match(/\{[^{}]*"input_i"[^{}]*\}/);
let failed = false;
if (match) {
  const stats = JSON.parse(match[0]);
  const integrated = Number(stats.input_i);
  const truePeak = Number(stats.input_tp);
  console.log(`loudness: ${integrated.toFixed(1)} LUFS integrated, true peak ${truePeak.toFixed(1)} dBFS (target about -16 LUFS, peak <= -1)`);
  if (!Number.isFinite(integrated) || integrated < -40) {
    console.error('FAIL: audio looks silent or near silent.');
    failed = true;
  } else if (integrated < -20 || integrated > -12) {
    console[strict ? 'error' : 'warn'](`${strict ? 'FAIL' : 'warn'}: loudness is outside the -20 to -12 LUFS comfort band.`);
    if (strict) failed = true;
  }
  if (Number.isFinite(truePeak) && truePeak > -1) {
    console[strict ? 'error' : 'warn'](`${strict ? 'FAIL' : 'warn'}: true peak above -1 dBFS can clip on phones.`);
    if (strict) failed = true;
  }
} else {
  console[strict ? 'error' : 'warn'](`${strict ? 'FAIL' : 'warn'}: could not parse loudnorm output; check the file by ear.`);
  if (strict) failed = true;
}
process.exit(failed ? 1 : 0);
