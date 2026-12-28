#!/usr/bin/env python3
"""Estimated word timings for previewing before TTS. `npm run tts` overwrites the result."""
import json, re, sys
name = sys.argv[1]
t, words = 0.1, []
for part in re.split(r'(\[pause\s+[\d.]+\])', open(f'src/videos/voice/{name}.txt', encoding='utf-8').read()):
    if part.startswith('[pause'):
        t += float(part[6:-1])
        continue
    for w in part.split():
        d = 0.08 + 0.15 * max(1, len(re.findall(r'[aiueo]', w.lower())))
        words.append({'w': w, 't0': round(t, 3), 't1': round(t + d, 3)})
        t += d + (0.25 if w[-1] in '.?' else 0.12 if w[-1] == ',' else 0.02)
json.dump({'audio': '', 'duration': round(t, 3), 'voice': 'estimate', 'lang': 'id', 'gap': 0.5, 'words': words},
          open(f'public/narration/{name}/narration.json', 'w'), ensure_ascii=False, indent=1)
print(f'{t:.1f}s, {len(words)} words')
