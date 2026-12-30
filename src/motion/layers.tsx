import React from 'react';
import {fillFor, type ShadeMode} from '../styles/gradient';

/**
 * Notebook-style parallax background. Keep it outside Camera, pass the
 * camera centre so it drifts slower than the scene, and raise blur during
 * close-ups for a rack-focus feel. Children render inside the layer.
 */
export const ParallaxBackground: React.FC<{
  t?: number;
  camX?: number;
  camY?: number;
  blur?: number;
  color?: string;
  inkColor?: string;
  accentColor?: string;
  width?: number;
  height?: number;
  children?: React.ReactNode;
  shade?: ShadeMode;
}> = ({
  t = 0, camX = 540, camY = 960, blur = 0, shade = 'gradient',
  color = '#f2ecdc', inkColor = '#2b2320', accentColor = '#d94a2b',
  width = 1080, height = 1920, children,
}) => {
  const px = -(camX - width / 2) * 0.09 + Math.sin(t * 0.7) * 4;
  const py = -(camY - height / 2) * 0.06;
  return (
    <svg
      width={width}
      height={height}
      style={{
        position: 'absolute', inset: 0,
        transform: `translate(${px}px, ${py}px) scale(1.08)`,
        filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
      }}
    >
      <rect x={-140} y={-140} width={width + 280} height={height + 280} fill={fillFor(color, {mode: shade, strength: 'strong'})} />
      {Array.from({length: Math.ceil(height / 64) + 2}).map((_, i) => (
        <line key={i} x1={-140} y1={40 + i * 64} x2={width + 140} y2={40 + i * 64} stroke={fillFor(inkColor, {mode: shade})} strokeWidth={2} opacity={0.055} />
      ))}
      <line x1={76} y1={-140} x2={76} y2={height + 140} stroke={fillFor(accentColor, {mode: shade})} strokeWidth={3} opacity={0.22} />
      {children}
    </svg>
  );
};

/** Short alias matching the name used in the v3 experiment video. */
export const Background = ParallaxBackground;

/**
 * Blurred foreground shapes at the frame edges. Raise amount during
 * close-ups so the subject feels separated from the camera.
 */
export const BlurredForeground: React.FC<{
  t?: number;
  camX?: number;
  amount?: number;
  colors?: [string, string, string];
  width?: number;
  height?: number;
  shade?: ShadeMode;
}> = ({t = 0, camX = 540, amount = 1, colors = ['#c9905f', '#3b7d84', '#d94a2b'], width = 1080, height = 1920, shade = 'gradient'}) => {
  if (amount <= 0.02) return null;
  const px = (camX - width / 2) * 0.22;
  return (
    <svg
      width={width}
      height={height}
      style={{position: 'absolute', inset: 0, filter: 'blur(9px)', opacity: 0.34 * amount, pointerEvents: 'none'}}
    >
      <g transform={`translate(${-px} ${Math.sin(t * 0.9) * 12})`}>
        <rect x={-70} y={height * 0.4} width={54} height={620} rx={27} fill={fillFor(colors[0], {mode: shade, strength: 'strong', kind: 'radial'})} transform={`rotate(14 0 ${height * 0.56})`} />
        <circle cx={width + 5} cy={height * 0.29} r={95} fill={fillFor(colors[1], {mode: shade, strength: 'strong', kind: 'radial'})} />
        <rect x={width - 65} y={height * 0.55} width={54} height={560} rx={27} fill={fillFor(colors[0], {mode: shade, strength: 'strong', kind: 'radial'})} transform={`rotate(-12 ${width - 40} ${height * 0.69})`} />
        <circle cx={-25} cy={height * 0.78} r={80} fill={fillFor(colors[2], {mode: shade, strength: 'strong', kind: 'radial'})} />
      </g>
    </svg>
  );
};

/** Short alias matching the name used in the v3 experiment video. */
export const Foreground = BlurredForeground;
