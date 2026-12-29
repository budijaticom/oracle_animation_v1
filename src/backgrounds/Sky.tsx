import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rnd, useT} from '../motion/anim';

/** Full-frame gradient with drifting dots. Keep it OUTSIDE the camera. */
export const Sky: React.FC<{colors: readonly [string, string]; drift?: number; scanlines?: string}> = ({
  colors,
  drift = 18,
  scanlines,
}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: `linear-gradient(${colors[0]}, ${colors[1]})`}}>
      <svg width={1080} height={1920}>
        {Array.from({length: 60}).map((_, i) => {
          const depth = 0.3 + rnd(i + 9) * 0.7;
          const y = (((rnd(i + 50) * 2100 - t * drift * depth) % 2100) + 2100) % 2100;
          return <circle key={i} cx={rnd(i) * 1080} cy={y - 90} r={2 + 5 * depth} fill="#fff" opacity={0.08 + 0.22 * depth} />;
        })}
        {scanlines
          ? Array.from({length: 80}).map((_, i) => (
              <rect key={i} y={((i * 24 + t * 40) % 1920)} width={1080} height={6} fill={scanlines} opacity={0.06} />
            ))
          : null}
      </svg>
    </AbsoluteFill>
  );
};
