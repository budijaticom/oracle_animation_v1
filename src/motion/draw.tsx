import React from 'react';
import {fillFor, type ShadeMode} from '../styles/gradient';

const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** A line that draws itself on as p goes from 0 to 1. */
export const DrawLine: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  p: number;
  color?: string;
  width?: number;
  outlineColor?: string;
  outlineWidth?: number;
  jointColor?: string;
  jointRadius?: number;
  dash?: string;
  shade?: ShadeMode;
}> = ({
  x1, y1, x2, y2, p,
  color = '#2b2320', width = 10,
  outlineColor, outlineWidth,
  jointColor, jointRadius = 0, dash, shade = 'gradient',
}) => {
  const q = clamp01(p);
  if (q <= 0) return null;
  return (
    <g strokeLinecap="round">
      {outlineColor ? (
        <line
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={fillFor(outlineColor, {mode: shade})} strokeWidth={outlineWidth ?? width + 12}
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - q}
        />
      ) : null}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={fillFor(color, {mode: shade})} strokeWidth={width}
        pathLength={dash ? undefined : 1}
        strokeDasharray={dash ?? 1}
        strokeDashoffset={dash ? undefined : 1 - q}
        opacity={dash ? q : 1}
      />
      {jointRadius > 0 ? (
        <circle cx={mix(x1, x2, q)} cy={mix(y1, y2, q)} r={jointRadius} fill={fillFor(jointColor ?? color, {mode: shade, kind: 'radial'})} />
      ) : null}
    </g>
  );
};

/** Popsicle-stick version of DrawLine, with outline and a joint dot. */
export const Stick: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  p: number;
  color?: string;
  outlineColor?: string;
  jointColor?: string;
  shade?: ShadeMode;
}> = ({x1, y1, x2, y2, p, color = '#c9905f', outlineColor = '#2b2320', jointColor = '#e2a13b', shade = 'gradient'}) => (
  <DrawLine
    x1={x1} y1={y1} x2={x2} y2={y2} p={p}
    color={color} width={20}
    outlineColor={outlineColor} outlineWidth={34}
    jointColor={jointColor} jointRadius={17} shade={shade}
  />
);
