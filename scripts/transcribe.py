#!/usr/bin/env python3
"""Turn a recorded voice file into the same narration.mp3 + narration.json that tts.py writes.

  python3 scripts/transcribe.py --name neuralnetwork-id --file voice.wav --lang id \
      --replace sarap=saraf --replace nuron=neuron

Word times come from faster-whisper (pip install faster-whisper; the first run downloads
the model). Silences are NOT trimmed, so the times stay true to the recording.
Read the printed text and fix misheard words with --replace.
"""
import argparse, json, os, re, subprocess

ap = argparse.ArgumentParser()
ap.add_argument('--name', required=True)
ap.add_argument('--file', required=True)
ap.add_argument('--lang', default='id')
ap.add_argument('--model', default='small')
ap.add_argument('--replace', action='append', default=[], metavar='HEARD=CORRECT')
ap.add_argument('--out', default='public/narration')
a = ap.parse_args()

fixes = {}
for r in a.replace:
    heard, sep, right = r.partition('=')
    if not sep or not heard or not right:
        ap.error(f'--replace needs HEARD=CORRECT, got {r!r}')
    fixes[heard.lower()] = right

from faster_whisper import WhisperModel

segments, _ = WhisperModel(a.model, compute_type='int8').transcribe(
    a.file, language=a.lang, word_timestamps=True)

used, words = set(), []
for seg in segments:
    for w in seg.words:
        lead, core, tail = re.match(r'^(\W*)(.*?)(\W*)$', w.word.strip()).groups()
        if core.lower() in fixes:
            used.add(core.lower())
            right = fixes[core.lower()]
            core = right[0].upper() + right[1:] if core[:1].isupper() else right
        text = w.word.strip()
        if text.startswith('-') and words:  # 'lapisan' + '-lapisan' is one Indonesian word
            words[-1]['w'] += lead + core + tail
            words[-1]['t1'] = round(w.end, 3)
        elif lead + core + tail:
            words.append({'w': lead + core + tail, 't0': round(w.start, 3), 't1': round(w.end, 3)})
if not words:
    raise SystemExit('no speech found')

out = f'{a.out}/{a.name}'
os.makedirs(out, exist_ok=True)
mp3 = f'{out}/narration.mp3'

# One fixed gain to -16 LUFS, then limit peaks (same target as tts.py).
log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', a.file, '-af', 'ebur128', '-f', 'null', '-'],
                     capture_output=True, text=True, check=True).stderr
loud = re.findall(r'I:\s+(-?[\d.]+) LUFS', log)
gain = -16 - float(loud[-1]) if loud and float(loud[-1]) > -70 else 0
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a.file, '-af',
                f'volume={gain:.2f}dB,alimiter=limit=0.95:level=false', '-c:a', 'libmp3lame', '-q:a', '2', mp3],
               check=True)
duration = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3],
                                capture_output=True, text=True, check=True).stdout)

with open(f'{out}/narration.json', 'w', encoding='utf-8') as f:
    json.dump({'audio': f'narration/{a.name}/narration.mp3', 'duration': round(duration, 3),
               'voice': 'user-upload', 'lang': a.lang, 'words': words}, f, ensure_ascii=False, indent=2)
print(' '.join(w['w'] for w in words))
for unused in sorted(set(fixes) - used):
    print(f'warning: --replace {unused} matched nothing')
print(f'{duration:.2f}s, {len(words)} words -> {out}/narration.json')
