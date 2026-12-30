import React from 'react';
import {theme} from '../theme';
import {fillFor, type ShadeMode} from '../styles/gradient';

export const WORKER = {
  line: '#22303d', // ink — soft charcoal, not black
  skin: '#f2c9a0',
  skinShade: '#d9a878',
  shirt: '#2f6f7c', // muted teal — flat, no glow
  shirtShade: '#255863',
  hair: '#3a2c28',
  gaugeFrame: '#22303d',
  empty: '#e2d4bb',
  low: '#e0912f',
  ok: '#5aa763',
  good: '#3f9b6e',
  cheek: '#e8a58f',
};

type Props = {
  /** 0 = flat (burned out), 1 = full. Drives the chest gauge fill + colour. */
  charge?: number;
  /** Soft blink lines instead of eyes. */
  blink?: boolean;
  /** Tired face: droop eyes, flat mouth, slight slouch. */
  tired?: boolean;
  /** Worried face: raised brows, small "o" mouth. */
  worried?: boolean;
  /** Happy face: brighter eyes, upturned mouth. */
  happy?: boolean;
  /** Show the desk + laptop in front of the worker. */
  desk?: boolean;
  /** Slight lean of the whole body, degrees (positive = slump forward). */
  slump?: number;
  /** Gradient shading by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

/**
 * A flat cartoon office worker at a laptop, centre ~ (0,0), ~5 heads tall,
 * big head, noodle arms, thick ink, flat fills. The chest carries a battery
 * gauge (0 = flat, 1 = full) that changes colour with charge — the carrying
 * visual for a video about energy at work. Reusable brand asset, same knob
 * pattern as TabbyCat / Starfish (blink / tired / worried / happy).
 */
export const Worker: React.FC<Props> = ({
  charge = 0.8,
  blink,
  tired,
  worried,
  happy,
  desk = true,
  slump = 0,
  shade = 'gradient',
}) => {
  const c = Math.max(0, Math.min(1, charge));
  const gauge = c >= 0.66 ? WORKER.good : c >= 0.33 ? WORKER.ok : WORKER.low;
  // body slumps as charge drops (or via slump prop)
  const droop = slump + (1 - c) * 8;
  // At a desk the body bends at the hips and the desk and hands stay put.
  const HIP = 280;
  const lean = desk ? `rotate(${droop} 0 ${HIP})` : undefined;
  const rad = (droop * Math.PI) / 180;
  const shoulder = (x: number) => [
    x * Math.cos(rad) - (70 - HIP) * Math.sin(rad),
    HIP + x * Math.sin(rad) + (70 - HIP) * Math.cos(rad),
  ];
  const deskArms = [-1, 1].map((side) => {
    const [x, y] = shoulder(side * 92);
    return `M ${x} ${y} Q ${side * 195} 190 ${side * 172} 312`;
  });

  // mouth by expression
  const mouth = worried
    ? 'M -22 70 q 22 -20 44 0 q -22 26 -44 0 Z'
    : happy
      ? 'M -26 62 q 26 34 52 0'
      : tired
        ? 'M -24 66 q 24 8 48 0'
        : 'M -26 62 q 26 22 52 0';

  // eyes by expression
  const eye = (x: number) =>
    blink ? (
      <path key={x} d={`M ${x - 18} -4 q 18 12 36 0`} fill="none" stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} strokeLinecap="round" />
    ) : tired ? (
      <g key={x} transform={`translate(${x} -4)`}>
        <path d="M -20 -8 q 20 -14 40 0" fill="none" stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={7} strokeLinecap="round" />
        <ellipse rx={15} ry={13} fill={fillFor('#fff', {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={7} />
        <circle cy={4} r={7} fill={fillFor(WORKER.line, {mode: shade})} />
      </g>
    ) : (
      <g key={x} transform={`translate(${x} -4)`}>
        <ellipse rx={17} ry={worried ? 19 : 15} fill={fillFor('#fff', {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={7} />
        <circle cy={worried ? 2 : 3} r={worried ? 8 : 9} fill={fillFor(WORKER.line, {mode: shade})} />
      </g>
    );

  // brow by expression
  const brow = worried
    ? 'M -58 -34 l 30 -12 M 28 -46 l 30 12'
    : tired
      ? 'M -58 -32 l 30 4 M 28 -28 l 30 -4'
      : 'M -58 -36 l 30 -6 M 28 -42 l 30 6';

  return (
    <g transform={desk ? undefined : `rotate(${droop})`}>
      {/* ---- body ---- */}
      <g transform={lean}>
      {/* torso */}
      <path d="M -96 40 q -14 150 6 240 q 90 34 180 0 q 20 -90 6 -240 Z" fill={fillFor(WORKER.shirt, {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={10} strokeLinejoin="round" />
      {/* collar */}
      <path d="M -34 40 q 34 30 68 0" fill={fillFor(WORKER.shirtShade, {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={7} strokeLinecap="round" />
      {desk ? null : (
        <g>
          {/* left arm resting down */}
          <path d="M -92 70 q -34 90 -18 176" fill="none" stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={64} strokeLinecap="round" />
          <path d="M -92 70 q -34 90 -18 176" fill="none" stroke={fillFor(WORKER.shirt, {mode: shade})} strokeWidth={48} strokeLinecap="round" />
          {/* right arm raised toward the keyboard */}
          <path d="M 92 70 q 44 60 40 150" fill="none" stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={64} strokeLinecap="round" />
          <path d="M 92 70 q 44 60 40 150" fill="none" stroke={fillFor(WORKER.shirt, {mode: shade})} strokeWidth={48} strokeLinecap="round" />
          {/* hands */}
          <circle cx={-112} cy={250} r={30} fill={fillFor(WORKER.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} />
          <circle cx={136} cy={222} r={30} fill={fillFor(WORKER.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} />
        </g>
      )}

      {/* ---- chest battery gauge (the carrying visual) ---- */}
      <g transform="translate(0 150)">
        {/* battery nub */}
        <rect x={54} y={-30} width={20} height={60} rx={7} fill={fillFor(WORKER.gaugeFrame, {mode: shade})} />
        {/* frame */}
        <rect x={-72} y={-42} width={128} height={84} rx={16} fill={fillFor(WORKER.gaugeFrame, {mode: shade})} />
        <rect x={-62} y={-32} width={108} height={64} rx={10} fill={fillFor(WORKER.empty, {mode: shade})} />
        {/* fill, scaled from the left edge */}
        <g transform={`translate(-62 -32) scale(${Math.max(0.02, c)} 1)`}>
          <rect width={108} height={64} rx={10} fill={fillFor(gauge, {mode: shade})} />
        </g>
        {/* charge ticks */}
        {[-6, 6].map((y) => (
          <line key={y} x1={-58} y1={y} x2={42} y2={y} stroke={fillFor(WORKER.gaugeFrame, {mode: shade})} strokeWidth={4} opacity={0.25} />
        ))}
      </g>

      </g>

      {/* arms reaching to the desk */}
      {desk
        ? deskArms.map((d) => (
            <g key={d} fill="none" strokeLinecap="round">
              <path d={d} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={64} />
              <path d={d} stroke={fillFor(WORKER.shirt, {mode: shade})} strokeWidth={48} />
            </g>
          ))
        : null}

      <g transform={lean}>
      {/* ---- head ---- */}
      <g transform="translate(0 -10)">
        {/* neck */}
        <rect x={-26} y={30} width={52} height={44} fill={fillFor(WORKER.skinShade, {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} />
        {/* ears */}
        <circle cx={-102} cy={-18} r={20} fill={fillFor(WORKER.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} />
        <circle cx={102} cy={-18} r={20} fill={fillFor(WORKER.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} />
        {/* head */}
        <ellipse rx={104} ry={96} fill={fillFor(WORKER.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={10} />
        {/* hair cap */}
        <path d="M -104 -18 q -6 -92 104 -96 q 110 4 104 96 q -30 -52 -104 -52 q -74 0 -104 52 Z" fill={fillFor(WORKER.hair, {mode: shade, strength: 'soft'})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} strokeLinejoin="round" />
        {/* brows */}
        <path d={brow} fill="none" stroke={fillFor(WORKER.hair, {mode: shade, strength: 'soft'})} strokeWidth={11} strokeLinecap="round" />
        {/* eyes */}
        {eye(-42)}
        {eye(42)}
        {/* nose */}
        <path d="M 0 8 q 12 14 0 24" fill="none" stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={8} strokeLinecap="round" />
        {/* mouth */}
        <path d={mouth} fill={fillFor(worried ? WORKER.line : 'none', {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        {/* cheeks when happy */}
        {happy ? (
          <>
            <circle cx={-70} cy={44} r={13} fill={fillFor(WORKER.cheek, {mode: shade})} opacity={0.7} />
            <circle cx={70} cy={44} r={13} fill={fillFor(WORKER.cheek, {mode: shade})} opacity={0.7} />
          </>
        ) : null}
      </g>

      </g>

      {/* ---- desk + laptop in front ---- */}
      {desk ? (
        <g transform="translate(0 330)">
          <rect x={-320} y={0} width={640} height={30} rx={10} fill={fillFor(WORKER.line, {mode: shade})} />
          {/* laptop base + screen, low enough to leave the gauge in view */}
          <path d="M -130 -12 l 260 0 l -16 14 l -228 0 Z" fill={fillFor('#8a99a6', {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-115} y={-108} width={230} height={98} rx={12} fill={fillFor('#aab8c2', {mode: shade})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} />
          <rect x={-101} y={-95} width={202} height={72} rx={7} fill={fillFor(c > 0.33 ? '#cfe3e0' : '#d8cdb8', {mode: shade})} />
          {/* hands on the desk, either side of the laptop */}
          {[-172, 172].map((x) => (
            <circle key={x} cx={x} cy={-14} r={30} fill={fillFor(WORKER.skin, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(WORKER.line, {mode: shade})} strokeWidth={9} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export default Worker;