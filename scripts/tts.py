#!/usr/bin/env python3
"""tts.py — voice a script.txt with edge-tts → narration.mp3 + narration.json.

Word timings come from edge-tts WordBoundary events; inter-word silences are
tightened with ffmpeg silencedetect; overall loudness is levelled to -16 LUFS.

Script syntax:
  plain text                    spoken with --voice
  [pause 1.5]                   inserts 1.5 s of silence there (aligned to scenes)
  [voice en-US-JennyNeural]…[/voice]   speak a span with another voice

Usage:
  python3 scripts/tts.py --name howml --file src/videos/voice/how-ml.txt \
      --voice en-US-AndrewNeural --gap 0.5 --lang en

Outputs (into public/narration/<name>/):
  narration.mp3
  narration.json  { audio, duration, voice, lang, gap, words: [{w, t0, t1}, ...] }

Requires: python3, edge-tts, ffmpeg, ffprobe.
"""

import argparse
import asyncio
import json
import os
import re
import subprocess
import sys
import tempfile
import time

import edge_tts

PUNCT_AFTER = '.,;:!?…"\'”’»)'
SR = 24000  # edge-tts speaks at 24 kHz mono

ap = argparse.ArgumentParser()
ap.add_argument('--name', required=True)
ap.add_argument('--file')
ap.add_argument('--text')
ap.add_argument('--voice', default='en-US-AndrewNeural')
ap.add_argument('--rate', default='+0%')
ap.add_argument('--pitch', default='+0Hz')
ap.add_argument('--gap', type=float, default=0.5, help='max inter-word silence (s)')
ap.add_argument('--lang', default='en')
ap.add_argument('--out', default='public/narration')
ap.add_argument('--retries', type=int, default=3)
a = ap.parse_args()

text = a.text if a.text else open(a.file, encoding='utf-8').read() if a.file else sys.exit('pass --text or --file')
text = ' '.join(text.split())


def duration(path):
    return float(subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
        capture_output=True, text=True, check=True).stdout)


async def speak(text, path, voice):
    """Speak text into path; return [(word, t0, t1), ...]."""
    said = []
    c = edge_tts.Communicate(text, voice, rate=a.rate, pitch=a.pitch, boundary='WordBoundary')
    with open(path, 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio':
                f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                t0 = ch['offset'] / 1e7
                t1 = t0 + ch['duration'] / 1e7
                said.append((ch['text'], round(t0, 3), round(t1, 3)))
    return said


def attach(clean, said):
    """Widen each spoken word to the punctuation touching it — 'learn' → 'learn?'."""
    out, cur = [], 0
    for w, t0, t1 in said:
        i = clean.find(w, cur)
        if i < 0:
            out.append({'w': w, 't0': t0, 't1': t1})
            continue
        s, e = i, i + len(w)
        while s > cur and not clean[s - 1].isspace():
            s -= 1
        while e < len(clean) and clean[e] in PUNCT_AFTER:
            e += 1
        out.append({'w': clean[s:e], 't0': t0, 't1': t1})
        cur = e
    return out


def tighten(src, dst, said, keep, fixed):
    """Cut inter-word silence down to `keep` s; leave [pause] spans (fixed) alone."""
    det = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-af',
         'silencedetect=noise=-42dB:d=0.1', '-f', 'null', '-'],
        capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', det)]
    ends = [float(x) for x in re.findall(r'silence_end: (-?[\d.]+)', det)]
    quiet = list(zip(starts, ends + [duration(src)] * (len(starts) - len(ends))))

    cuts = []
    for (_, _, e), (_, s, _) in zip(said, said[1:]):
        if s - e <= keep or any(f0 < s and e < f1 for f0, f1 in fixed):
            continue
        for q0, q1 in quiet:
            x, y = max(q0, e - 0.05), min(q1, s + 0.05)
            if y - x > keep:
                cuts.append((x + keep / 2, y - keep / 2))
    merged = []
    for c0, c1 in sorted(cuts):
        if merged and c0 <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], c1))
        else:
            merged.append((c0, c1))
    cuts = merged

    keepers, at = [], 0.0
    for c0, c1 in cuts:
        keepers.append((at, c0))
        at = c1
    keepers.append((at, None))
    sel = '+'.join(
        f'between(t,{k0:.3f},{k1:.3f})' if k1 is not None else f'gte(t,{k0:.3f})'
        for k0, k1 in keepers)
    subprocess.run(
        ['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-af',
         f"aselect='{sel}',asetpts=N/SR/TB", '-c:a', 'libmp3lame', '-q:a', '2', dst],
        check=True)

    shift = lambda t: t - sum(c1 - c0 for c0, c1 in cuts if c1 <= t)
    return [(w, round(shift(t0), 3), round(shift(t1), 3)) for w, t0, t1 in said]


def level(path):
    """Bring the file to -16 LUFS, limiting peaks; leave silence alone."""
    out = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'],
        capture_output=True, text=True).stderr
    got = re.findall(r'I:\s+(-?[\d.]+) LUFS', out)
    if not got or float(got[-1]) < -70:
        return
    tmp = path + '.lvl.mp3'
    subprocess.run(
        ['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-af',
         f'volume={-16 - float(got[-1]):.2f}dB,alimiter=limit=0.95:level=false',
         '-c:a', 'libmp3lame', '-q:a', '2', tmp], check=True)
    os.replace(tmp, path)


out = f'{a.out}/{a.name}'
os.makedirs(out, exist_ok=True)
mp3 = f'{out}/narration.mp3'
tmp = tempfile.mkdtemp()

parts = re.split(r'(\[pause\s+[\d.]+\]|\[voice\s+[^\]\s]+\]|\[/voice\])', text)
clean = ' '.join(p.strip() for p in parts[::2] if p.strip())

pieces, said, fixed, at, voice = [], [], [], 0.0, a.voice
try:
    for i, p in enumerate(parts):
        if i % 2:  # tag
            if p.startswith('[pause'):
                s = float(p[6:-1].strip('] '))
                pieces.append(('silence', s))
                fixed.append((at, at + s))
                at += s
            elif p.startswith('[voice'):
                voice = p[7:-1].strip()
            else:
                voice = a.voice
            continue
        if not p.strip():
            continue
        seg = f'{tmp}/seg{i}.mp3'
        words = None
        for n in range(a.retries + 1):
            try:
                words = asyncio.run(speak(p.strip(), seg, voice))
                break
            except (edge_tts.exceptions.NoAudioReceived, TimeoutError) as e:
                if n == a.retries:
                    raise
                time.sleep(2 * (n + 1))
        said += [(w, round(t0 + at, 3), round(t1 + at, 3)) for w, t0, t1 in words]
        pieces.append(('file', seg))
        at += duration(seg)
except edge_tts.exceptions.NoAudioReceived:
    sys.exit(f'{voice} returned no audio: the voice may be down on Microsoft\'s side')

# Concatenate pieces (with tiny fades on speech so joins don't click)
inputs, chains = [], []
for i, (kind, v) in enumerate(pieces):
    if kind == 'silence':
        inputs += ['-f', 'lavfi', '-t', str(v), '-i', f'anullsrc=r={SR}:cl=mono']
        chains.append(f'[{i}]aformat=sample_rates={SR}:channel_layouts=mono[p{i}]')
    else:
        inputs += ['-i', v]
        chains.append(
            f'[{i}]aformat=sample_rates={SR}:channel_layouts=mono,'
            f'afade=t=in:d=0.012,afade=t=out:st={max(0, duration(v) - 0.03):.3f}:d=0.03[p{i}]')
graph = ';'.join(chains) + ';' + ''.join(f'[p{i}]' for i in range(len(pieces))) + f'concat=n={len(pieces)}:v=0:a=1[out]'
whole = f'{tmp}/whole.mp3'
subprocess.run(
    ['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', graph,
     '-map', '[out]', '-c:a', 'libmp3lame', '-q:a', '2', whole], check=True)

if a.gap is not None:
    said = tighten(whole, mp3, said, a.gap, fixed)
else:
    os.replace(whole, mp3)
level(mp3)

dur = duration(mp3)
words = attach(clean, said)
data = {
    'audio': f'narration/{a.name}/narration.mp3',
    'duration': round(dur, 3),
    'voice': a.voice,
    'lang': a.lang,
    'gap': a.gap,
    'words': words,
}
with open(f'{out}/narration.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print(f'{mp3}  {dur:.2f}s, {len(words)} words → {out}/narration.json')
