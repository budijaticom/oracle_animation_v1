import type {Beat, KineticPalette, KineticSfx} from '../components/primitives/KineticKit';
import {theme} from '../theme';

/**
 * "What is a vector database?" — 30s vertical explainer.
 * 1080x1920 @ 30fps, 900 frames (25.1s of VO + a ~5s hold on the end card).
 *
 * Built entirely as DATA on the KineticKit — no custom components. This file
 * is the proof that a new kinetic-typography video is authored as a `Beat[]`
 * + SFX array, not as hand-written React scenes.
 *
 * Reference: 1970s technical-report / risograph print (same as ai-mistake).
 * The narration: en-US-AndrewNeural, 64 words, 25.06s.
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

export const beats: Beat[] = [
  {
    start: 0,
    end: 2.4,
    label: 'The problem',
    no: '01 / 07',
    body: [
      {kind: 'kicker', text: 'SEARCH ENGINES', badge: 'Q', at: 0, mb: 20},
      {kind: 'head', text: 'MATCH EXACT WORDS', at: 6, size: 84},
      {kind: 'head', text: '— that’s the old way —', at: 34, size: 40, accent: true},
    ],
  },
  {
    start: 2.4,
    end: 4.4,
    label: 'The gap',
    no: '02 / 07',
    body: [
      {kind: 'head', text: 'BUT MEANING', at: 0, size: 84},
      {kind: 'head', text: "ISN'T A SINGLE WORD", at: 18, size: 64},
      {kind: 'head', text: 'So a keyword search misses it.', at: 46, size: 34, accent: true, mt: 24},
    ],
  },
  {
    start: 4.4,
    end: 10.2,
    label: 'The idea',
    no: '03 / 07',
    body: [
      {kind: 'head', text: 'A VECTOR DB', at: 0, size: 84},
      {kind: 'head', text: 'TURNS EACH IDEA', at: 12, size: 56},
      {kind: 'head', text: 'INTO NUMBERS', at: 34, size: 56},
      {kind: 'custom', render: (
        <div style={{marginTop: 30, fontFamily: rio.sans, fontSize: 48, fontWeight: 800, letterSpacing: '-0.03em', color: rio.accent, background: rio.card, border: `4px solid ${rio.ink}`, padding: '20px 28px', display: 'inline-block'}}>
          “an embedding” ✱
        </div>
      )},
      {kind: 'head', text: 'similar meanings sit close', at: 90, size: 36, accent: true, mt: 24},
    ],
  },
  {
    start: 10.2,
    end: 14.6,
    label: 'The example',
    no: '04 / 07',
    body: [
      {kind: 'head', text: 'ASK:', at: 0, size: 48},
      {kind: 'head', text: '“movies like Dune”', at: 10, size: 64, accent: true},
      {kind: 'custom', render: (
        <div style={{marginTop: 30, fontFamily: rio.sans, fontSize: 40, fontWeight: 800, letterSpacing: '-0.02em', color: rio.ink}}>
          → finds it by <span style={{color: rio.accent}}>vibe</span>, not keyword
        </div>
      )},
    ],
  },
  {
    start: 14.6,
    end: 18.3,
    label: 'Any modality',
    no: '05 / 07',
    body: [
      {kind: 'head', text: 'IMAGES · AUDIO · TEXT', at: 0, size: 72},
      {kind: 'rows', rows: [
        {no: '01', label: 'ALL BECOME POINTS', at: 20},
        {no: '02', label: 'YOU CAN COMPARE THEM', at: 55},
        {no: '03', label: 'BY MEANING', at: 95},
      ]},
    ],
  },
  {
    start: 18.3,
    end: 20.1,
    label: 'Payoff',
    no: '06 / 07',
    body: [
      {kind: 'head', text: 'YOU’RE SEARCHING', at: 0, size: 84},
      {kind: 'head', text: 'MEANING ITSELF.', at: 18, size: 104, accent: true},
    ],
  },
  {
    start: 20.1,
    end: 24.6,
    label: 'The point',
    no: '07 / 07',
    body: [
      {kind: 'head', text: 'THAT’S HOW AI', at: 0, size: 72},
      {kind: 'head', text: 'REMEMBERS, RELATES,', at: 18, size: 56},
      {kind: 'head', text: 'AND PULLS UP THE RIGHT', at: 46, size: 56},
      {kind: 'head', text: 'CONTEXT INSTANTLY.', at: 70, size: 64, accent: true},
    ],
  },
  {
    start: 24.6,
    end: 30,
    label: 'Save this',
    no: '— / —',
    body: [
      {kind: 'head', text: 'VECTOR DB:', at: 0, size: 72},
      {kind: 'head', text: 'SEARCH BY MEANING,', at: 18, size: 56},
      {kind: 'head', text: 'NOT JUST WORDS.', at: 36, size: 56, accent: true},
    ],
  },
];

export const sfx: KineticSfx[] = [
  {at: 0, name: 'bass-hit', volume: 0.5},
  {at: 2.4, name: 'whoosh', volume: 0.34},
  {at: 4.4, name: 'pop', volume: 0.42},
  {at: 6.4, name: 'ding', volume: 0.4},
  {at: 10.2, name: 'whoosh', volume: 0.36},
  {at: 12.2, name: 'bass-hit', volume: 0.46},
  {at: 14.6, name: 'whoosh', volume: 0.34},
  {at: 16.6, name: 'pop', volume: 0.4},
  {at: 18.3, name: 'ding', volume: 0.42},
  {at: 20.1, name: 'whoosh', volume: 0.36},
  {at: 21.1, name: 'bass-hit', volume: 0.48},
  {at: 24.6, name: 'whoosh', volume: 0.4},
  {at: 26.0, name: 'ding', volume: 0.5},
];
