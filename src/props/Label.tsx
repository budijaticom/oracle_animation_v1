import React from 'react';
import {theme} from '../theme';
import {pop, useT} from '../motion/anim';
import {vivid} from '../styles/vivid';

const font = theme.fonts.sans;

/** Headline that pops in at `at` seconds. */
export const Title: React.FC<{at: number; y: number; size?: number; color?: string; children: string; x?: number}> = ({
  at, y, x = 540, size = 76, color = vivid.white, children,
}) => {
  const s = pop(useT(), at);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <text textAnchor="middle" dominantBaseline="central" fontFamily={font} fontWeight={900} fontSize={size} fill={color} stroke={vivid.ink} strokeWidth={size * 0.18} strokeLinejoin="round" paintOrder="stroke">
        {children}
      </text>
    </g>
  );
};

/** Rounded tag. Width is estimated from the text length. */
export const Pill: React.FC<{at: number; x: number; y: number; size?: number; fill?: string; children: string}> = ({
  at, x, y, size = 50, fill = vivid.white, children,
}) => {
  const s = pop(useT(), at);
  if (s <= 0) return null;
  const w = children.length * size * 0.62 + size * 1.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-size * 0.9} width={w} height={size * 1.8} rx={size * 0.9} fill={fill} />
      <text textAnchor="middle" dominantBaseline="central" fontFamily={font} fontWeight={900} fontSize={size} fill={vivid.ink}>
        {children}
      </text>
    </g>
  );
};
