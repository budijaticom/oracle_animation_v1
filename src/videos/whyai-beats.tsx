import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {KineticPalette} from '../components/primitives/KineticKit';
import type {BeatSpec, ContentBlock} from '../lib/kinetic-gen';
import {findPhrase, generateVideo, splitClauses} from '../lib/kinetic-gen';
import {theme} from '../theme';
import type {Narration} from '../audio/types';
import narrationJson from '../../public/narration/whyai/narration.json';

const narration = narrationJson as Narration;

/**
 * "Why is AI getting smarter and faster?" — ~45s vertical explainer (English,
 * en-US-AriaNeural at +20%, 114 words / 42.62s + 3s end-card hold).
 *
 * Content-only build on KineticKit + kinetic-gen: every block voice-locked
 * with `say:` / `pulseOn:`. Two bespoke `custom` graphics (log-log scaling
 * chart, transformer vs-graphic) live here.
 *
 * Look: full-bleed poster (posterLook, hard cuts).
 * Palette: blueprint spec sheet — pale drafting blue / blueprint navy /
 * drafting orange. Fresh reference, distinct from risograph + tabby.
 */

export const blueprint: KineticPalette = {
  paper: '#eaf0f6',
  card: '#f4f8fc',
  ink: '#12283f',
  accent: '#ff6a13',
  accentBright: '#ff8a3d',
  inkSoft: 'rgba(18,40,63,0.55)',
  sans: theme.fonts.sans,
  dots: 'rgba(18,40,63,0.10)',
};

/* ------------------------- Custom graphics --------------------------------- */

/** Log-log scaling chart: error drops on a straight line as compute/data/params rise. */
const ScalingChart: React.FC<{palette: KineticPalette; start: number}> = ({palette, start}) => {
  const frame = useCurrentFrame();
  const p = Math.max(0, Math.min(1, (frame - start) / 34));
  const w = 820;
  const h = 300;
  const x0 = 70;
  const y0 = 40;
  const x1 = w - 20;
  const y1 = h - 46;
  const lineLen = 760;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{marginTop: 26}}>
      {/* axes */}
      <g stroke={palette.ink} strokeWidth="4">
        <line x1={x0} y1={y0} x2={x0} y2={y1} />
        <line x1={x0} y1={y1} x2={x1} y2={y1} />
      </g>
      {/* ticks */}
      <g stroke={palette.ink} strokeWidth="3" opacity="0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={x0 + ((x1 - x0) * i) / 4} y1={y1} x2={x0 + ((x1 - x0) * i) / 4} y2={y1 - 10} />
        ))}
      </g>
      {/* descending straight line, drawn on */}
      <line
        x1={x0 + 24}
        y1={y0 + 26}
        x2={x0 + 24 + lineLen * p}
        y2={y0 + 26 + (y1 - y0 - 48) * p}
        stroke={palette.accent}
        strokeWidth="10"
        strokeLinecap="round"
      />
      {/* dots on the line */}
      {[0.15, 0.38, 0.62, 0.85].map((t, i) =>
        p > 0.2 + t * 0.55 ? (
          <circle
            key={i}
            cx={x0 + 24 + lineLen * t}
            cy={y0 + 26 + (y1 - y0 - 48) * t}
            r="11"
            fill={palette.paper}
            stroke={palette.accent}
            strokeWidth="6"
          />
        ) : null,
      )}
      {/* axis labels */}
      <text x={x0 + 12} y={y0 + 22} fontFamily="monospace" fontSize="24" fontWeight="700" fill={palette.ink} opacity="0.7">
        ERROR
      </text>
      <text x={x1 - 150} y={y1 + 36} fontFamily="monospace" fontSize="24" fontWeight="700" fill={palette.ink} opacity="0.7">
        COMPUTE →
      </text>
    </svg>
  );
};

/** Transformer: one word at a time (dim) vs whole sentence at once (accent). */
const VsGraphic: React.FC<{palette: KineticPalette; start: number}> = ({palette, start}) => {
  const frame = useCurrentFrame();
  const rowOn = frame >= start + 18;
  const sentOn = frame >= start + 30;
  const words = ['THE', 'CAT', 'SAT', 'ON', 'THE', 'MAT'];
  const cell = (txt: string, key: string, accent: boolean) => (
    <span
      key={key}
      style={{
        display: 'inline-block',
        fontFamily: 'monospace',
        fontWeight: 700,
        fontSize: 30,
        padding: '8px 12px',
        border: `3px solid ${accent ? palette.accent : palette.ink}`,
        color: accent ? palette.paper : palette.ink,
        background: accent ? palette.accent : 'transparent',
        marginRight: 8,
        marginBottom: 8,
      }}
    >
      {txt}
    </span>
  );
  return (
    <div style={{marginTop: 22}}>
      <div style={{fontFamily: 'monospace', fontSize: 22, fontWeight: 700, letterSpacing: '0.1em', color: palette.inkSoft}}>
        ONE WORD AT A TIME
      </div>
      <div style={{marginTop: 8, opacity: rowOn ? 1 : 0.2}}>
        {words.map((w, i) => cell(w, `w${i}`, false))}
      </div>
      <div style={{fontFamily: 'monospace', fontSize: 22, fontWeight: 700, letterSpacing: '0.1em', color: palette.accent, marginTop: 16}}>
        WHOLE SENTENCE AT ONCE
      </div>
      <div style={{marginTop: 8, opacity: sentOn ? 1 : 0.2, display: 'flex', flexWrap: 'wrap', maxWidth: 820}}>
        {words.map((w, i) => cell(w, `s${i}`, true))}
      </div>
    </div>
  );
};

/* ------------------------------ Beat specs --------------------------------- */

const clauses = splitClauses(narration.words, 0.25);
const beatStart = (clauseIdx: number) => clauses[clauseIdx].start;
const localFrame = (clauseIdx: number, phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) return 0;
  return Math.max(0, Math.round((narration.words[i].t0 - beatStart(clauseIdx)) * 30));
};

const chartStart = localFrame(5, 'error drops');
const vsStart = localFrame(8, 'at once');

const BEATS: BeatSpec[] = [
  {label: 'THE RATE', no: '01 / 10', clause: [0, 1], blocks: [
    {kind: 'kicker', text: 'SINCE 2010', badge: 'FIG. 1', mb: 20, at: 0},
    {kind: 'head', text: 'TRAINING COMPUTE', size: 46, at: 0, mt: 6},
    {kind: 'head', text: 'UP 4× A YEAR', size: 108, accent: true, at: 0, pulseOn: 'four times', mt: 12, rotate: -1.2},
  ]},
  {label: 'THE DOUBLING', no: '02 / 10', clause: 2, blocks: [
    {kind: 'head', text: 'DOUBLING EVERY', size: 56, say: "That's a doubling"},
    {kind: 'head', text: '6 MONTHS', size: 130, accent: true, say: 'six months', pulseOn: 'six months', mt: 8},
  ]},
  {label: 'BEFORE 2010', no: '03 / 10', clause: 3, blocks: [
    {kind: 'head', text: 'BEFORE 2010,', size: 52, say: 'Before 2010'},
    {kind: 'card', accent: true, head: ['DOUBLING TIME', 'PRE-2010'], big: {value: '20', unit: 'months'}, foot: 'VS 6 MONTHS NOW', footColor: 'accent', say: 'took twenty', mt: 24},
  ]},
  {label: 'THE QUESTION', no: '04 / 10', layout: 'bleed', chrome: false, clause: 4, blocks: [
    {kind: 'head', text: 'WHY DOES MORE COMPUTE', size: 60, say: 'Why does more compute'},
    {kind: 'head', text: 'MAKE IT SMARTER?', size: 86, accent: true, say: 'make it smarter', pulseOn: 'smarter', mt: 10},
  ]},
  {label: 'SCALING LAWS', no: '05 / 10', layout: 'top', clause: 5, blocks: [
    {kind: 'head', text: 'SCALING LAWS', size: 64, say: 'Scaling laws'},
    {kind: 'custom', say: 'error drops', render: <ScalingChart palette={blueprint} start={chartStart} />},
    {kind: 'head', text: 'COMPUTE · DATA · PARAMETERS', size: 34, say: 'every time you add', mt: 8},
  ]},
  {label: 'THE OTHER AXIS', no: '06 / 10', clause: 6, blocks: [
    {kind: 'head', text: 'AND IT’S GETTING', size: 52, say: "And it's getting"},
    {kind: 'head', text: 'FASTER', size: 132, accent: true, say: 'faster', pulseOn: 'faster', mt: 6, rotate: -1.5},
    {kind: 'head', text: 'ON TOP OF SMARTER', size: 56, bg: true, say: 'on top of smarter', mt: 16},
  ]},
  {label: 'ALGORITHMS', no: '07 / 10', clause: 7, blocks: [
    {kind: 'head', text: 'BETTER ALGORITHMS', size: 50, say: 'Better algorithms'},
    {kind: 'card', accent: true, head: ['SAME SCORE', 'COMPUTE HALVED'], big: {value: '½', unit: '×'}, foot: 'EVERY 8 MONTHS', footColor: 'accent', say: 'half the compute', mt: 18, pulseOn: 'eight months'},
  ]},
  {label: 'THE TRANSFORMER', no: '08 / 10', clause: [8, 9], blocks: [
    {kind: 'kicker', text: 'THE TRANSFORMER', badge: '2017', mb: 14, at: 0},
    {kind: 'custom', say: 'the transformer', render: <VsGraphic palette={blueprint} start={vsStart} />},
    {kind: 'head', text: 'READS IT AT ONCE.', size: 62, accent: true, say: 'at once', pulseOn: 'once', mt: 10},
    {kind: 'head', text: 'NOT ONE WORD AT A TIME.', size: 38, bg: true, say: 'instead of one word', mt: 10},
  ]},
  {label: 'THE CHIPS', no: '09 / 10', clause: 10, blocks: [
    {kind: 'kicker', text: 'AND THE CHIPS', badge: 'FLOP/s', mb: 16, say: 'the chips'},
    {kind: 'head', text: 'DOUBLE IN SPEED', size: 62, say: 'double in speed'},
    {kind: 'card', accent: true, head: ['HARDWARE', 'PER DOUBLING'], big: {value: '2', unit: '×'}, foot: 'EVERY 2½ YEARS', footColor: 'accent', say: 'two and a half', mt: 18, pulseOn: 'years'},
  ]},
  {label: 'THREE CURVES', no: '10 / 10', layout: 'bleed', chrome: false, clause: [11, 12], blocks: [
    {kind: 'head', text: 'THREE CURVES.', size: 64, say: 'Three curves'},
    {kind: 'head', text: 'STACKED,', size: 72, say: 'Stacked'},
    {kind: 'head', text: 'MULTIPLYING.', size: 104, accent: true, say: 'multiplying', pulseOn: 'multiplying', mt: 4},
  ]},
  {label: 'THE ANSWER', no: '11 / 11', layout: 'bleed', chrome: false, clause: 13, hold: 3, blocks: [
    {kind: 'head', text: 'THAT’S WHY', size: 50, say: "That's why"},
    {kind: 'head', text: 'A FRONTIER MODEL', size: 76, say: 'frontier model'},
    {kind: 'head', text: 'COMES OUT EVERY FEW MONTHS.', size: 48, bg: true, say: 'comes out', mt: 14},
  ]},
];

/** Load-time guard: every phrase lock must resolve against the narration. */
const unresolved = BEATS.flatMap((b) =>
  b.blocks.flatMap((bl: ContentBlock) =>
    [bl.say, bl.pulseOn, bl.shakeOn, bl.wobbleOn]
      .filter((p): p is string => typeof p === 'string')
      .filter((p) => findPhrase(narration.words, p) === null),
  ),
);
if (unresolved.length) {
  throw new Error(`whyai: phrase locks not found in narration: ${unresolved.join(' | ')}`);
}

const generated = generateVideo({words: narration.words, beats: BEATS});

export const DURATION_FRAMES = Math.ceil((generated.beats[generated.beats.length - 1].end + 0.1) * 30);
export const beats = generated.beats;
export const sfx = [
  ...generated.sfx,
  {at: beatStart(2) + 1.5, name: 'pop', volume: 0.36},
  {at: localFrame(3, 'took twenty') / 30 + beatStart(3), name: 'tick', volume: 0.34},
  {at: localFrame(7, 'half the compute') / 30 + beatStart(7), name: 'pop', volume: 0.38},
  {at: localFrame(10, 'two and a half') / 30 + beatStart(10), name: 'tick', volume: 0.34},
  {at: localFrame(12, 'multiplying') / 30 + beatStart(11), name: 'bass-hit', volume: 0.42},
];
