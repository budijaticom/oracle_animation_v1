import React from 'react';
import {theme} from '../theme';
import {fillFor, type ShadeMode} from '../styles/gradient';

/**
 * "Laboratory notebook" palette for the neural-network explainer + rig.
 * One accent (signal red for firing events); teal for the machine side.
 */
export const NEURO = {
  ink: '#2b2320', // warm charcoal ink
  inkSoft: 'rgba(43,35,32,0.55)',
  paper: '#f2ecdc', // warm notebook paper
  paperDim: '#e8dfc8',
  grid: 'rgba(43,35,32,0.07)',
  red: '#d94a2b', // the accent: signal / firing / error
  redDark: '#b23a20',
  teal: '#3b7d84', // the machine side
  tealDark: '#2a5b61',
  cream: '#faf6ea',
  grey: '#8f8574',
  // NeuronKid
  skin: '#f0c49a',
  skinShade: '#d9a878',
  coat: '#faf6ea',
  coatShade: '#e2d9c2',
  glove: '#3b7d84',
  hair: '#4a3626',
  cheek: '#e8a58f',
};

type Props = {
  /** Soft blink lines instead of eyes. */
  blink?: boolean;
  /** Happy face: upturned mouth + cheeks. */
  happy?: boolean;
  /** Surprised face: wide eyes, small o mouth. */
  surprised?: boolean;
  /** Thinking face: eyes up, mouth to one side. */
  thinking?: boolean;
  /** Hold a pencil up in the right hand. */
  showPencil?: boolean;
  /** Raise the left arm to point/sketch (0 down, 1 up). */
  point?: number;
  /** Tilt of the whole body, degrees (negative = left). */
  tilt?: number;
  /** Gradient shading by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

/**
 * A flat cartoon "neuroscientist kid" — white lab coat, round glasses pushed
 * up on the forehead, a red pencil. Big head, thick ink, flat fills, vintage
 * scientific-illustration look. The carrying object of the neuro video is the
 * neuron he sketches. Reusable brand asset, same knob pattern as Worker /
 * CryptoKid / TabbyCat (blink / happy / surprised / thinking).
 */
export const NeuronKid: React.FC<Props> = ({
  blink,
  happy,
  surprised,
  thinking,
  showPencil = true,
  point = 0,
  tilt = 0,
  shade = 'gradient',
}) => {
  const m = NEURO;
  const mouth = surprised
    ? 'M -10 62 q 10 18 20 0 Z'
    : happy
      ? 'M -26 58 q 26 32 52 0'
      : thinking
        ? 'M -18 62 q 24 14 42 -4'
        : 'M -24 62 q 24 20 48 0';
  const eye = (x: number) =>
    blink ? (
      <path key={x} d={`M ${x - 18} -4 q 18 12 36 0`} fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={9} strokeLinecap="round" />
    ) : (
      <g key={x} transform={`translate(${x} -4)`}>
        <ellipse rx={surprised ? 18 : 16} ry={surprised ? 20 : 16} fill={fillFor('#fff', {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={7} />
        {/* eyes look up when thinking */}
        <circle cy={thinking ? -5 : 3} cx={thinking ? 4 : 0} r={surprised ? 9 : 9} fill={fillFor(m.ink, {mode: shade})} />
      </g>
    );
  const brow = surprised
    ? 'M -60 -44 l 30 -8 M 30 -52 l 30 8'
    : happy
      ? 'M -58 -38 l 30 -8 M 28 -46 l 30 8'
      : 'M -58 -40 l 30 -6 M 28 -46 l 30 6';

  return (
    <g transform={`rotate(${tilt})`}>
      {/* ---- body ---- */}
      {/* torso (lab coat) */}
      <path
        d="M -88 44 q -12 130 6 214 q 82 30 160 0 q 18 -84 6 -214 Z"
        fill={fillFor(m.coat, {mode: shade})}
        stroke={fillFor(m.ink, {mode: shade})}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      {/* coat lapels */}
      <path d="M -30 44 L -6 120 L 0 60 Z" fill={fillFor(m.coatShade, {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 30 44 L 6 120 L 0 60 Z" fill={fillFor(m.coatShade, {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={7} strokeLinejoin="round" />
      {/* coat pocket */}
      <rect x={44} y={150} width={56} height={44} rx={8} fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={7} />
      <g transform="translate(0 26)">
        {/* shirt + bow tie (accents the kid's chest) */}
        <path d="M -14 60 q 14 20 28 0 l -6 -18 h -16 Z" fill={fillFor(m.teal, {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={6} />
        <circle cx={-16} cy={54} r={9} fill={fillFor(m.red, {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={5} />
        <circle cx={16} cy={54} r={9} fill={fillFor(m.red, {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={5} />
      </g>

      {/* left arm — down, or raised to point/sketch */}
      <g transform={`rotate(${110 * Math.max(0, Math.min(1, point))} -84 74)`}>
        <path d="M -84 74 q -30 80 -16 150" fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={60} strokeLinecap="round" />
        <path d="M -84 74 q -30 80 -16 150" fill="none" stroke={fillFor(m.coat, {mode: shade})} strokeWidth={44} strokeLinecap="round" />
        <circle cx={-104} cy={224} r={28} fill={fillFor(m.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={9} />
      </g>

      {/* right arm — raised, holding the pencil */}
      <g>
        <path d="M 84 74 q 38 60 34 140" fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={60} strokeLinecap="round" />
        <path d="M 84 74 q 38 60 34 140" fill="none" stroke={fillFor(m.coat, {mode: shade})} strokeWidth={44} strokeLinecap="round" />
        {showPencil ? (
          <g transform="translate(118 214) rotate(24) translate(0 -10)">
            {/* red pencil */}
            <rect x={-13} y={-110} width={26} height={150} rx={10} fill={fillFor(m.red, {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={8} />
            <path d="M -13 40 h 26 l -13 44 Z" fill={fillFor('#f7e3b0', {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={8} strokeLinejoin="round" />
            <rect x={-13} y={-132} width={26} height={26} rx={8} fill={fillFor('#f29bb0', {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={8} />
            <line x1={0} y1={-106} x2={0} y2={34} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={5} opacity={0.25} />
          </g>
        ) : null}
        <circle cx={118} cy={214} r={28} fill={fillFor(m.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={9} />
      </g>

      {/* ---- head ---- */}
      <g transform="translate(0 -18)">
        {/* neck */}
        <rect x={-24} y={34} width={48} height={40} fill={fillFor(m.skinShade, {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={9} />
        {/* ears */}
        <circle cx={-96} cy={-14} r={18} fill={fillFor(m.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={9} />
        <circle cx={96} cy={-14} r={18} fill={fillFor(m.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={9} />
        {/* head */}
        <ellipse rx={96} ry={88} fill={fillFor(m.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={10} />
        {/* messy hair fringe */}
        <path
          d="M -92 -34 q 6 -70 40 -78 M -60 -100 q 20 -22 44 -12 M -10 -116 q 26 -6 44 10 M 40 -104 q 26 10 36 34 M 76 -80 q 16 16 20 40"
          fill="none"
          stroke={fillFor(m.hair, {mode: shade, strength: 'soft'})}
          strokeWidth={14}
          strokeLinecap="round"
        />
        {/* round glasses pushed up on the forehead */}
        <g transform="translate(0 -56)">
          <circle cx={-40} cy={0} r={24} fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={8} />
          <circle cx={40} cy={0} r={24} fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={8} />
          <line x1={-16} y1={0} x2={16} y2={0} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={8} />
        </g>
        {/* brows */}
        <path d={brow} fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={10} strokeLinecap="round" />
        {/* eyes */}
        {eye(-38)}
        {eye(38)}
        {/* nose */}
        <path d="M 0 6 q 11 12 0 22" fill="none" stroke={fillFor(m.ink, {mode: shade})} strokeWidth={8} strokeLinecap="round" />
        {/* mouth */}
        <path d={mouth} fill={fillFor(surprised ? m.ink : 'none', {mode: shade})} stroke={fillFor(m.ink, {mode: shade})} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        {/* cheeks when happy */}
        {happy ? (
          <>
            <circle cx={-64} cy={40} r={12} fill={fillFor(m.cheek, {mode: shade})} opacity={0.7} />
            <circle cx={64} cy={40} r={12} fill={fillFor(m.cheek, {mode: shade})} opacity={0.7} />
          </>
        ) : null}
      </g>
    </g>
  );
};

export default NeuronKid;
