import React from 'react';

/** Pulsing dashed ring that marks the current focus target in a close-up. */
export const FocusRing: React.FC<{
  x: number;
  y: number;
  r: number;
  t: number;
  opacity?: number;
  color?: string;
  innerColor?: string;
}> = ({x, y, r, t, opacity = 1, color = '#d94a2b', innerColor = '#fff8ea'}) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) rotate(${t * 24})`}>
    <circle
      r={r + Math.sin(t * 5) * 7}
      fill="none"
      stroke={color}
      strokeWidth={7}
      strokeDasharray="34 24"
      strokeLinecap="round"
      opacity={0.9}
    />
    <circle r={r * 0.72} fill="none" stroke={innerColor} strokeWidth={4} strokeDasharray="10 18" opacity={0.75} />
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
}> = ({x = 540, y = 960, r = 520, opacity = 0.22, width = 1080, height = 1920}) => (
  <g opacity={opacity} pointerEvents="none">
    <defs>
      <radialGradient id="motion-focus-spotlight">
        <stop offset="0%" stopColor="#000" stopOpacity="0" />
        <stop offset="62%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
      </radialGradient>
    </defs>
    <rect x={x - r * 1.7} y={y - r * 1.7} width={r * 3.4} height={r * 3.4} fill="url(#motion-focus-spotlight)" />
    <rect width={width} height={height} fill="none" />
  </g>
);
