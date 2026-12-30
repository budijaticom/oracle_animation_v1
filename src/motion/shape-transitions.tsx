import React from 'react';
import {prog} from './anim';
import {fillFor, type ShadeMode} from '../styles/gradient';

const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Morphs a circle into a polygon. Pass the polygon points in order; the
 * starting circle is sampled at the same number of points. Use it as a
 * match transition, for example ball to triangle or icon to diagram.
 */
export const MorphShape: React.FC<{
  p: number;
  points: [number, number][];
  center?: [number, number];
  radius?: number;
  opacity?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  shade?: ShadeMode;
}> = ({
  p, points, center, radius = 285, opacity = 1, shade = 'gradient',
  fill = '#3b7d8422', stroke = '#3b7d84', strokeWidth = 16, dash = '30 18',
}) => {
  const q = clamp01(p);
  const cx = center?.[0] ?? points.reduce((sum, point) => sum + point[0], 0) / points.length;
  const cy = center?.[1] ?? points.reduce((sum, point) => sum + point[1], 0) / points.length;
  const rendered = points.map(([tx, ty], i) => {
    const a = -Math.PI / 2 + (i / points.length) * Math.PI * 2;
    const x = mix(cx + Math.cos(a) * radius, tx, q);
    const y = mix(cy + Math.sin(a) * radius, ty, q);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return (
    <polygon
      points={rendered}
      fill={fillFor(fill, {mode: shade, strength: 'strong'})}
      stroke={fillFor(stroke, {mode: shade})}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      strokeDasharray={dash}
      opacity={opacity}
    />
  );
};

/** Diagonal colour wipe centred on a beat change. HTML/SVG overlay layer. */
export const Wipe: React.FC<{
  t: number;
  at: number;
  color: string;
  accentColor?: string;
  seconds?: number;
  width?: number;
  height?: number;
  shade?: ShadeMode;
}> = ({t, at, color, accentColor = '#e2a13b', seconds = 0.6, width = 1080, height = 1920, shade = 'gradient'}) => {
  const p = prog(t, at - seconds / 2, at + seconds / 2);
  if (p <= 0 || p >= 1) return null;
  const x = mix(-width * 1.25, width * 1.25, p);
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <g transform={`translate(${x} 0) skewX(-14)`} opacity={Math.sin(p * Math.PI) * 0.92}>
        <rect x={-260} y={-200} width={520} height={height + 400} fill={fillFor(color, {mode: shade, strength: 'strong'})} />
        <rect x={260} y={-200} width={70} height={height + 400} fill={fillFor(accentColor, {mode: shade, strength: 'strong'})} />
      </g>
    </svg>
  );
};
