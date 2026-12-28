import React from 'react';
import type {KineticPalette} from '../components/primitives/KineticKit';
import type {BeatSpec} from '../lib/kinetic-gen';
import {theme} from '../theme';
import {findPhrase, generateVideo} from '../lib/kinetic-gen';
import type {Narration} from '../audio/types';
import narrationJson from '../../public/narration/takutgelap/narration.json';
import {BigEye, FactChip, FlashlightCone, NightWalker, TimelineBar} from './takut-gelap-fx';

const narration = narrationJson as Narration;

/**
 * "Kenapa kita takut gelap?" rev 2 — ~31s vertical explainer, Bahasa Indonesia
 * (id-ID-GadisNeural VO, 27.55s + ~4.4s end-card hold). Same voice + timing as
 * rev 1; richer visuals: flashlight cone, draw-on timeline, closing eye, lux
 * fact chip, alarm wobble on the AMIGDALA card, hollow/sticker/rotated type,
 * typewriter line, night-walker silhouette. Monster eyes + "lights out" dip +
 * Ken Burns zoom live in the wrapper (takut-gelap.tsx).
 *
 * Every block voice-locks with `say: "…"` — no hand-timed frames. The guard
 * below makes any typo in a phrase lock throw at load time instead of
 * silently falling back to auto timing.
 */

/** Night-print palette — same geometry as risograph, inverted for dark. */
export const malam: KineticPalette = {
  paper: '#141a2c',
  card: '#1b2340',
  ink: '#efe6cd',
  accent: '#e8a83e',
  accentBright: '#ffc46b',
  inkSoft: 'rgba(239,230,205,0.55)',
  sans: theme.fonts.sans,
  dots: 'rgba(239,230,205,0.13)',
};

const BEATS: BeatSpec[] = [
  {label: 'Mengapa kita?', no: '01 / 08', clause: 0, blocks: [
    {kind: 'custom', render: <FlashlightCone palette={malam} />},
    {kind: 'kicker', text: 'PSIKOLOGI MALAM', badge: '?', mb: 20, say: 'Takut'},
    {kind: 'head', text: 'TAKUT GELAP', size: 96, say: 'Takut gelap', rotate: -2},
    {kind: 'head', text: 'BUKAN KELEMAHAN.', size: 64, bg: true, say: 'bukan kelemahan'},
  ]},
  {label: 'Alarm kuno', no: '02 / 08', clause: 1, blocks: [
    {kind: 'head', text: 'ALARM KUNO', size: 88, say: 'alarm kuno', rotate: -1.5},
    {kind: 'type', text: 'menyelamatkan leluhur kita…', size: 40, cps: 16, say: 'menyelamatkan'},
    {kind: 'custom', say: 'menyelamatkan', render: <TimelineBar palette={malam} />},
  ]},
  {label: 'Di gelap', no: '03 / 08', clause: [2, 3], blocks: [
    {kind: 'head', text: 'DI GELAP,', size: 60, say: 'Di gelap', rotate: -1.5},
    {kind: 'head', text: 'MATA KITA BUTA.', size: 84, accent: true, say: 'mata kita buta'},
    {kind: 'custom', say: 'mata kita buta', render: <BigEye palette={malam} />},
    {kind: 'custom', say: 'mata kita buta', after: 0.5, render: <FactChip palette={malam} />},
  ]},
  {label: 'Pusat alarm', no: '04 / 08', clause: [4, 6], blocks: [
    {kind: 'card', say: 'Amigdala', accent: true, wobbleOn: 'menyalakan',
      head: ['PUSAT ALARM', 'DI OTAK'], big: {value: 'AMIGDALA'},
      foot: 'menyalakan waspada', footColor: 'accent'},
  ]},
  {label: 'Imajinasi', no: '05 / 08', clause: [7, 8], blocks: [
    {kind: 'head', text: 'IMAJINASI MENGISI', size: 56, say: 'Imajinasi mengisi'},
    {kind: 'head', text: 'BAYANGAN → MONSTER', size: 52, hollow: true, say: 'bayangan jadi', pulseOn: 'monster', rotate: -2, mt: 16},
    {kind: 'head', text: 'SUARA KECIL → ANCAMAN', size: 52, say: 'suara kecil', rotate: 1.2, mt: 12},
  ]},
  {label: 'Sebenarnya', no: '06 / 08', clause: [9, 10], blocks: [
    {kind: 'head', text: 'BUKAN GELAPNYA.', size: 88, say: 'bukan gelapnya', rotate: -2},
    {kind: 'head', text: 'YANG TIDAK TERLIHAT.', size: 64, accent: true, say: 'tidak terlihat', shakeOn: 'tidak terlihat'},
  ]},
  {label: 'Payoff', no: '07 / 08', clause: [11, 13], layout: 'bleed', chrome: false, blocks: [
    {kind: 'head', text: 'YANG TAKUT GELAP,', size: 72, say: 'gelap bertahan'},
    {kind: 'head', text: 'BERTAHAN.', size: 72, bg: true, say: 'bertahan'},
    {kind: 'head', text: 'YANG JALAN MALAM,', size: 50, say: 'jalan malam', mt: 24},
    {kind: 'head', text: 'TIDAK SEMPAT JADI KAKEK.', size: 50, hollow: true, say: 'tidak sempat', pulseOn: 'kakek', rotate: 1.5},
    {kind: 'custom', say: 'jalan malam', render: <NightWalker palette={malam} />},
  ]},
  {label: 'Simpan', layout: 'bleed', chrome: false, silent: true, hold: 4.4, blocks: [
    {kind: 'kicker', text: 'TAKEAWAY', badge: '★', mb: 20, at: 6},
    {kind: 'head', text: 'ALARM JUTAAN TAHUN.', size: 84, at: 20, rotate: -1.5},
    {kind: 'head', text: 'SIMPAN UNTUK MALAM GELAPMU.', size: 48, bg: true, at: 34, rotate: -1, drift: [0, -2]},
  ]},
];

/** Load-time guard: every phrase lock must resolve against the narration. */
const unresolved = BEATS.flatMap((b) =>
  b.blocks.flatMap((bl) =>
    [bl.say, bl.pulseOn, bl.shakeOn, bl.wobbleOn]
      .filter((p): p is string => typeof p === 'string')
      .filter((p) => findPhrase(narration.words, p) === null),
  ),
);
if (unresolved.length) {
  throw new Error(`takut-gelap: phrase locks not found in narration: ${unresolved.join(' | ')}`);
}

const generated = generateVideo({words: narration.words, beats: BEATS});

/** First occurrence of `phrase` (already guarded above), for cue timing. */
const wordAt = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  return i === null ? null : narration.words[i];
};

// Extra cues on top of the auto beat-boundary ones (kept sparse + voice-led):
// typewriter ticks while "menyelamatkan leluhur kita…" types out (16 cps),
// and a soft pop when the lux fact chip stamps in.
const typeAt = wordAt('menyelamatkan')?.t0 ?? 3.9;
const chipAt = (wordAt('mata kita buta')?.t0 ?? 7.2) + 0.5;
const tickCues = [0.15, 0.55, 0.95, 1.35].map((d) => ({
  at: +(typeAt + d).toFixed(2),
  name: 'tick',
  volume: 0.28,
}));

/** Composition length, derived from the generated timeline (never drifts). */
export const DURATION_FRAMES = Math.ceil((generated.beats[generated.beats.length - 1].end + 0.1) * 30);

export const beats = generated.beats;
export const sfx = [...generated.sfx, ...tickCues, {at: +chipAt.toFixed(2), name: 'pop', volume: 0.4}];
