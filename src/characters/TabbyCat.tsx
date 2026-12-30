import React from 'react';
import {darken, fillFor, type ShadeMode} from '../styles/gradient';

export const CAT = {fur: '#f08a35', dark: '#c4601c', belly: '#ffe2bd', line: '#2a1a12'};

type Props = {
  /** 'whole' = head on with all four legs; 'front'/'rear' = one half of the body. */
  part?: 'whole' | 'front' | 'rear';
  /** 0 = tucked, 1 = stretched out. */
  legs?: number;
  /** hind legs of a whole cat; defaults to `legs`. */
  hindLegs?: number;
  tail?: boolean;
  /** tail swing in degrees. */
  sway?: number;
  blink?: boolean;
  /** wide eyes and open mouth. */
  scared?: boolean;
  /** Gradient shading by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

const Leg: React.FC<{x: number; angle: number; length: number; color: string; shade?: ShadeMode}> = ({x, angle, length, color, shade = 'gradient'}) => (
  <g transform={`translate(${x} 60) rotate(${angle})`}>
    <line y2={length} stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={78} strokeLinecap="round" />
    <line y2={length} stroke={fillFor(color, {mode: shade})} strokeWidth={60} strokeLinecap="round" />
    <ellipse cy={length + 10} rx={42} ry={30} fill={fillFor(CAT.belly, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={9} />
  </g>
);

/** A tabby seen along its spine, so a roll is a plain 2D rotation. Centre is (0,0). */
export const TabbyCat: React.FC<Props> = ({part = 'whole', legs = 1, hindLegs = legs, tail = true, sway = 0, blink, scared, shade = 'gradient'}) => {
  const len = (v: number) => 55 + 140 * v;
  const spread = (v: number) => 12 + 26 * v;
  const front = part !== 'rear';
  return (
    <g>
      {tail && part !== 'front' ? (
        <g transform={`rotate(${sway} 0 -90)`}>
          <path d="M0 -90 C 30 -220, 170 -200, 150 -320" fill="none" stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={70} strokeLinecap="round" />
          <path d="M0 -90 C 30 -220, 170 -200, 150 -320" fill="none" stroke={fillFor(CAT.fur, {mode: shade, strength: 'soft', kind: 'radial'})} strokeWidth={52} strokeLinecap="round" />
        </g>
      ) : null}
      {part === 'whole' ? (
        <>
          <Leg shade={shade} x={-120} angle={30 + spread(hindLegs)} length={len(hindLegs)} color={darken(CAT.fur, 'strong')} />
          <Leg shade={shade} x={120} angle={-30 - spread(hindLegs)} length={len(hindLegs)} color={darken(CAT.fur, 'strong')} />
        </>
      ) : null}
      <Leg shade={shade} x={-75} angle={spread(legs)} length={len(legs)} color={CAT.fur} />
      <Leg shade={shade} x={75} angle={-spread(legs)} length={len(legs)} color={CAT.fur} />
      <ellipse rx={165} ry={150} fill={fillFor(CAT.fur, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={11} />
      {front ? (
        <>
          <ellipse cy={60} rx={88} ry={76} fill={fillFor(CAT.belly, {mode: shade, strength: 'soft', kind: 'radial'})} />
          <g transform="translate(0 -125)">
            <path d="M-138 -20 L-128 -168 L-42 -96 Z M138 -20 L128 -168 L42 -96 Z" fill={fillFor(CAT.fur, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={11} strokeLinejoin="round" />
            <ellipse rx={142} ry={116} fill={fillFor(CAT.fur, {mode: shade, strength: 'soft', kind: 'radial'})} stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={11} />
            <path d="M-34 -110 l8 46 M0 -114 v58 M34 -110 l-8 46" stroke={fillFor(CAT.dark, {mode: shade})} strokeWidth={15} strokeLinecap="round" />
            <ellipse cy={52} rx={66} ry={44} fill={fillFor(CAT.belly, {mode: shade, strength: 'soft', kind: 'radial'})} />
            {[-54, 54].map((x) =>
              blink ? (
                <path key={x} d={`M${x - 24} 0 q24 16 48 0`} fill="none" stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={10} strokeLinecap="round" />
              ) : (
                <g key={x} transform={`translate(${x} 0)`}>
                  <ellipse rx={scared ? 31 : 25} ry={scared ? 37 : 30} fill={fillFor('#fff', {mode: shade})} stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={8} />
                  <circle r={scared ? 11 : 18} fill={fillFor(CAT.line, {mode: shade})} />
                </g>
              ),
            )}
            <path d="M-16 32 h32 l-16 18 Z" fill={fillFor(CAT.line, {mode: shade})} />
            {scared ? (
              <ellipse cy={72} rx={17} ry={21} fill={fillFor(CAT.line, {mode: shade})} />
            ) : (
              <path d="M0 50 q-4 26 -30 20 M0 50 q4 26 30 20" fill="none" stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={8} strokeLinecap="round" />
            )}
            <path d="M-80 42 l-92 -14 M-80 62 l-88 14 M80 42 l92 -14 M80 62 l88 14" stroke={fillFor(CAT.line, {mode: shade})} strokeWidth={6} strokeLinecap="round" />
          </g>
        </>
      ) : (
        <path d="M-150 -40 q50 18 66 4 M-158 20 q50 16 70 2 M150 -40 q-50 18 -66 4 M158 20 q-50 16 -70 2" fill="none" stroke={fillFor(CAT.dark, {mode: shade})} strokeWidth={17} strokeLinecap="round" />
      )}
    </g>
  );
};
