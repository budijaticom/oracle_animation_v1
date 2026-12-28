import type {KineticPalette} from '../components/primitives/KineticKit';
import type {BeatSpec} from '../lib/kinetic-gen';
import {theme} from '../theme';
import {findPhrase, generateVideo} from '../lib/kinetic-gen';
import type {Narration} from '../audio/types';
import narrationJson from '../../public/narration/kucing/narration.json';

const narration = narrationJson as Narration;

/**
 * "Kenapa kucing disebut punya sembilan nyawa?" — ~39s vertical explainer,
 * Bahasa Indonesia (id-ID-GadisNeural VO at +20%, 35.26s + ~4.4s end-card
 * hold). Content-only build on KineticKit + kinetic-gen, same wiring as
 * takut-gelap: every block voice-locks with `say:`, no hand-timed frames.
 *
 * Look: full-bleed poster (centred type, no chrome, hard cuts — entrance is
 * 'hard', so `at`-pinned hook blocks are fully formed at frame 0).
 * Palette: warm cream / brown-black ink / tabby-orange accent ("1970s storybook
 * poster" reference — distinct from risograph red and the night print).
 */

/** Tabby-orange storybook palette. */
export const kucing: KineticPalette = {
  paper: '#f5edda',
  card: '#faf3e3',
  ink: '#26180e',
  accent: '#e2762b',
  accentBright: '#ff9440',
  inkSoft: 'rgba(38,24,14,0.55)',
  sans: theme.fonts.sans,
  dots: 'rgba(38,24,14,0.09)',
};

const BEATS: BeatSpec[] = [
  {label: 'Jatuh', no: '01 / 06', clause: [0, 2], blocks: [
    {kind: 'kicker', text: 'CEK FAKTA', badge: '9', mb: 24, at: 0},
    {kind: 'head', text: 'JATUH DARI LANTAI LIMA.', size: 72, at: 0, rotate: -1.5},
    {kind: 'head', text: 'BERDIRI. JALAN PULANG.', size: 46, bg: true, say: 'Berdiri', mt: 24, rotate: -0.8},
  ]},
  {label: 'Refleks', no: '02 / 06', clause: [3, 4], blocks: [
    {kind: 'head', text: 'REFLEKS PENERBALIK', size: 64, say: 'refleks penerbalik', rotate: -1.2},
    {kind: 'head', text: 'BERPUTAR DI UDARA DALAM', size: 44, say: 'berputar di udara', mt: 16},
    {kind: 'head', text: '0,03 DETIK.', size: 96, accent: true, say: '0,03 detik', pulseOn: 'detik', mt: 8},
  ]},
  {label: 'Payung', no: '03 / 06', clause: [5, 6], blocks: [
    {kind: 'head', text: 'MEMBENTANG', size: 64, say: 'Membentang'},
    {kind: 'head', text: 'SEPERTI PAYUNG.', size: 64, hollow: true, say: 'seperti payung', mt: 8, rotate: 1.2},
    {kind: 'head', text: 'JATUHNYA MELAMBAT.', size: 42, bg: true, say: 'jatuhnya melambat', mt: 20},
  ]},
  {label: 'Sembilan', no: '04 / 06', clause: [7, 11], blocks: [
    {kind: 'head', text: 'ANGKA SEMBILAN?', size: 60, say: 'Angka sembilan', rotate: -1},
    {kind: 'head', text: 'MESIR KUNO — KUCING SUCI.', size: 42, say: 'Mesir kuno', mt: 14},
    {kind: 'head', text: '3 × 3 = 9.', size: 96, accent: true, say: 'tiga kali tiga', pulseOn: 'tiga', mt: 8},
    {kind: 'head', text: 'ANGKA MISTIS.', size: 42, bg: true, say: 'angka mistis', mt: 14, rotate: -0.8},
  ]},
  {label: 'Payoff', no: '05 / 06', clause: [12, 14], layout: 'bleed', chrome: false, blocks: [
    {kind: 'head', text: 'BUKAN SEMBILAN NYAWA.', size: 66, say: 'Bukan sembilan', rotate: -1.5},
    {kind: 'head', text: 'FISIKA.', size: 96, accent: true, say: 'Fisika', pulseOn: 'Fisika', mt: 8},
    {kind: 'head', text: 'REFLEKS YANG BIKIN KITA IRI.', size: 40, hollow: true, say: 'bikin kita iri', mt: 16},
  ]},
  {label: 'Ikuti', layout: 'bleed', chrome: false, silent: true, hold: 7.5, blocks: [
    {kind: 'kicker', text: 'SIMPAN', badge: '★', mb: 20, at: 0},
    {kind: 'head', text: 'IKUTI.', size: 96, say: 'Ikuti', rotate: -1.5},
    {kind: 'head', text: 'SAINS FENOMENA SEHARI-HARI.', size: 40, bg: true, say: 'fenomena', rotate: -1, drift: [0, -2]},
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
  throw new Error(`kucing-nyawa: phrase locks not found in narration: ${unresolved.join(' | ')}`);
}

const generated = generateVideo({words: narration.words, beats: BEATS});

/** Composition length, derived from the generated timeline (never drifts). */
export const DURATION_FRAMES = Math.ceil((generated.beats[generated.beats.length - 1].end + 0.1) * 30);

export const beats = generated.beats;
/** Sparse cues: auto beat-boundary set + a soft pop when the "payung" shape lands. */
export const sfx = [
  ...generated.sfx,
  {at: 13.1, name: 'pop', volume: 0.4},
];
