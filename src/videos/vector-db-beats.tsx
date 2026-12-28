import type {Beat, KineticPalette, KineticSfx} from '../components/primitives/KineticKit';
import {theme} from '../theme';
import {generateVideo} from '../lib/kinetic-gen';
import type {Narration} from '../audio/types';
import narrationJson from '../../public/narration/vecdb/narration.json';

const narration = narrationJson as Narration;

/**
 * "What is a vector database?" — 30s vertical explainer.
 * 1080x1920 @ 30fps, 900 frames (25.1s of VO + a ~5s hold on the end card).
 *
 * Built on the KineticKit AND auto-timed from the narration word-timings by
 * `generateVideo` (kinetic-gen). Rev 3 — no more metronome pacing:
 *   - every block is voice-locked (`say: "…"`) → it pops in exactly when its
 *     words start being spoken (autos fill the remaining gaps in order);
 *   - verbs keep beats alive: `pulseOn` punches the accent line on its word,
 *     `shakeOn` hits the closer, `drift` floats cards during long holds;
 *   - layout varies per beat: the payoff + end card go full-`bleed` (no
 *     chrome), the closer sits `bottom` — not every frame is the same centred
 *     left column.
 * No hand-timed frames anywhere in this file.
 */

export const rio: KineticPalette = {
  paper: '#f2ead8',
  card: '#f8f1e2',
  ink: '#1a1712',
  accent: '#d93a2b',
  accentBright: '#ff5b3c',
  inkSoft: 'rgba(26,23,18,0.55)',
  sans: theme.fonts.sans,
};

const generated = generateVideo({
  words: narration.words,
  beats: [
    {label: 'The problem', no: '01 / 07', clause: [0, 0], blocks: [
      {kind: 'kicker', text: 'SEARCH ENGINES', badge: 'Q', mb: 20, instant: true},
      {kind: 'head', text: 'MATCH EXACT WORDS', size: 84, instant: true, pulseOn: 'exact words'},
      {kind: 'head', text: '— that’s the old way —', size: 40, accent: true},
    ]},
    {label: 'The gap', no: '02 / 07', clause: [1, 1], blocks: [
      {kind: 'head', text: 'BUT MEANING', size: 84, say: 'But meaning'},
      {kind: 'head', text: "ISN'T A SINGLE WORD", size: 64, say: "isn't a single"},
      {kind: 'head', text: 'So a keyword search misses it.', size: 34, accent: true, mt: 24},
    ]},
    {label: 'The idea', no: '03 / 07', clause: [2, 3], blocks: [
      {kind: 'head', text: 'A VECTOR DB', size: 84, say: 'A vector database'},
      {kind: 'head', text: 'TURNS EACH IDEA', size: 56, say: 'turns each idea'},
      {kind: 'head', text: 'INTO NUMBERS', size: 56, say: 'into numbers'},
      {kind: 'custom', say: 'an embedding', drift: [0, -2], render: (
        <div style={{marginTop: 30, fontFamily: rio.sans, fontSize: 48, fontWeight: 800, letterSpacing: '-0.03em', color: rio.accent, background: rio.card, border: `4px solid ${rio.ink}`, padding: '20px 28px', display: 'inline-block'}}>
          “an embedding” ✱
        </div>
      )},
      {kind: 'head', text: 'similar meanings sit close', size: 36, accent: true, mt: 24, say: 'similar meanings'},
    ]},
    {label: 'The example', no: '04 / 07', clause: [4, 6], blocks: [
      {kind: 'head', text: 'ASK:', size: 48, say: 'Ask'},
      {kind: 'head', text: '“movies like Dune”', size: 64, accent: true, say: 'movies like Dune', pulseOn: 'Dune'},
      {kind: 'custom', say: 'by vibe', render: (
        <div style={{marginTop: 30, fontFamily: rio.sans, fontSize: 40, fontWeight: 800, letterSpacing: '-0.02em', color: rio.ink}}>
          → finds it by <span style={{color: rio.accent}}>vibe</span>, not keyword
        </div>
      )},
    ]},
    {label: 'Any modality', no: '05 / 07', clause: [7, 8], blocks: [
      {kind: 'head', text: 'IMAGES · AUDIO · TEXT', size: 72, say: 'Images'},
      {kind: 'rows', say: 'all become points', rows: [
        {no: '01', label: 'ALL BECOME POINTS'},
        {no: '02', label: 'YOU CAN COMPARE THEM'},
        {no: '03', label: 'BY MEANING'},
      ]},
    ]},
    {label: 'Payoff', no: '06 / 07', clause: [9, 9], layout: 'bleed', chrome: false, blocks: [
      {kind: 'head', text: 'YOU’RE SEARCHING', size: 84, say: "You're searching"},
      {kind: 'head', text: 'MEANING ITSELF.', size: 104, accent: true, say: 'meaning itself', pulseOn: 'itself'},
    ]},
    {label: 'The point', no: '07 / 07', clause: [10, 11], layout: 'bottom', blocks: [
      {kind: 'head', text: 'THAT’S HOW AI', size: 72, say: "That's how AI"},
      {kind: 'head', text: 'REMEMBERS, RELATES,', size: 56, say: 'remembers'},
      {kind: 'head', text: 'AND PULLS UP THE RIGHT', size: 56, say: 'pulls up the right'},
      {kind: 'head', text: 'CONTEXT INSTANTLY.', size: 64, accent: true, say: 'context instantly', shakeOn: 'instantly'},
    ]},
    {label: 'Save this', layout: 'bleed', chrome: false, silent: true, hold: 5.4, blocks: [
      {kind: 'head', text: 'VECTOR DB:', size: 72, at: 6},
      {kind: 'head', text: 'SEARCH BY MEANING,', size: 56, at: 18},
      {kind: 'head', text: 'NOT JUST WORDS.', size: 56, accent: true, at: 30, drift: [0, -2]},
    ]},
  ],
});

export const beats: Beat[] = generated.beats;
export const sfx: KineticSfx[] = generated.sfx;
