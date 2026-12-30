import React, {useId} from 'react';
import {fillFor, type ShadeMode} from '../styles/gradient';

/** Pulsing dashed ring that marks the current focus target in a close-up. */
export const FocusRing: React.FC<{
  x: number;
  y: number;
  r: number;
  t: number;
  opacity?: number;
  color?: string;
  innerColor?: string;
  shade?: ShadeMode;
}> = ({x, y, r, t, opacity = 1, color = '#d94a2b', innerColor = '#fff8ea', shade = 'gradient'}) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) rotate(${t * 24})`}>
    <circle
      r={r + Math.sin(t * 5) * 7}
      fill="none"
      stroke={fillFor(color, {mode: shade})}
      strokeWidth={7}
      strokeDasharray="34 24"
      strokeLinecap="round"
      opacity={0.9}
    />
    <circle r={r * 0.72} fill="none" stroke={fillFor(innerColor, {mode: shade})} strokeWidth={4} strokeDasharray="10 18" opacity={0.75} />
  </g>
);

/** Soft vignette spotlight. Render inside an SVG, outside the camera layer. */
export const FocusSpotlight: React.FC<{
  x?: number;
  y?: number;
  r?: number;
  opacity?: number;
  width?: number;
  height?: number;
}> = ({x = 540, y = 960, r = 520, opacity = 0.22, width = 1080, height = 1920}) => {
  const id = `motion-focus-spotlight-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
  <g opacity={opacity} pointerEvents="none">
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor="#000" stopOpacity="0" />
        <stop offset="62%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
      </radialGradient>
    </defs>
    <rect x={x - r * 1.7} y={y - r * 1.7} width={r * 3.4} height={r * 3.4} fill={`url(#${id})`} />
    <rect width={width} height={height} fill="none" />
  </g>
  );
};
