import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rnd, useT} from '../motion/anim';
import {fillFor, lighten, type ShadeMode} from '../styles/gradient';

/**
 * Full-frame gradient sky with a soft radial glow and drifting dots.
 * Keep it OUTSIDE the camera. shade="flat" restores the solid top colour.
 */
export const Sky: React.FC<{
  colors: readonly [string, string];
  drift?: number;
  scanlines?: string;
  shade?: ShadeMode;
}> = ({colors, drift = 18, scanlines, shade = 'gradient'}) => {
  const t = useT();
  const background =
    shade === 'flat'
      ? colors[0]
      : `radial-gradient(circle at 30% 18%, ${lighten(colors[0], 'strong')} 0%, transparent 55%), linear-gradient(165deg, ${colors[0]} 0%, ${colors[1]} 100%)`;
  return (
    <AbsoluteFill style={{background}}>
      <svg width={1080} height={1920}>
        {Array.from({length: 60}).map((_, i) => {
          const depth = 0.3 + rnd(i + 9) * 0.7;
          const y = (((rnd(i + 50) * 2100 - t * drift * depth) % 2100) + 2100) % 2100;
          return (
            <circle
              key={i}
              cx={rnd(i) * 1080}
              cy={y - 90}
              r={2 + 5 * depth}
              fill={fillFor('#fff', {mode: shade, kind: 'radial'})}
              opacity={0.08 + 0.22 * depth}
            />
          );
        })}
        {scanlines
          ? Array.from({length: 80}).map((_, i) => (
              <rect
                key={i}
                y={(i * 24 + t * 40) % 1920}
                width={1080}
                height={6}
                fill={fillFor(scanlines, {mode: shade})}
                opacity={0.06}
              />
            ))
          : null}
      </svg>
    </AbsoluteFill>
  );
};
