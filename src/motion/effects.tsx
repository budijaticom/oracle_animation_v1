import React from 'react';
import {rnd} from './anim';
import {fillFor, type ShadeMode} from '../styles/gradient';

/** Short decaying shake for an impact. Wrap the thing that is hit. */
export const Shake: React.FC<{t: number; at: number; strength?: number; children: React.ReactNode}> = ({t, at, strength = 18, children}) => {
  const left = t >= at ? Math.max(0, 1 - (t - at) / 0.5) : 0;
  return <g transform={`translate(${Math.sin(t * 70) * strength * left} 0)`}>{children}</g>;
};

/** Dots travelling from one point to another: data, money, a voice being copied. */
export const Flow: React.FC<{t: number; from: [number, number]; to: [number, number]; count?: number; colour?: string; arc?: number; shade?: ShadeMode}> = ({
  t, from, to, count = 10, colour = '#ffd166', arc = 120, shade = 'gradient',
}) => (
  <g>
    {Array.from({length: count}).map((_, i) => {
      const q = (t * 0.7 + i / count) % 1;
      const x = from[0] + (to[0] - from[0]) * q;
      const y = from[1] + (to[1] - from[1]) * q - Math.sin(q * Math.PI) * arc;
      return <circle key={i} cx={x} cy={y} r={10 + rnd(i) * 12} fill={fillFor(colour, {mode: shade, kind: 'radial'})} />;
    })}
  </g>
);
