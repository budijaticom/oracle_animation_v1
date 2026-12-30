import React, {useId} from 'react';
import {fillFor, SoftHighlight, type ShadeMode} from '../styles/gradient';

/** Phone frame, 700×1200, origin at its centre. Children are clipped to the screen. */
export const Phone: React.FC<{screen: readonly [string, string]; children: React.ReactNode; shade?: ShadeMode}> = ({screen, children, shade = 'gradient'}) => {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <clipPath id={`clip-${id}`}>
          <rect x={-322} y={-572} width={644} height={1144} rx={64} />
        </clipPath>
        <linearGradient id={`screen-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={screen[0]} />
          <stop offset="1" stopColor={screen[1]} />
        </linearGradient>
      </defs>
      <rect x={-350} y={-600} width={700} height={1200} rx={90} fill={fillFor('#0f0e24', {mode: shade})} stroke={fillFor('#8e96c2', {mode: shade})} strokeWidth={10} />
      <g clipPath={`url(#clip-${id})`}>
        <rect x={-322} y={-572} width={644} height={1144} fill={`url(#screen-${id})`} />
        {children}
        {shade === 'gradient' ? <SoftHighlight cx={-170} cy={-420} rx={240} ry={130} opacity={0.22} /> : null}
      </g>
      <rect x={-90} y={-558} width={180} height={36} rx={18} fill={fillFor('#0f0e24', {mode: shade})} />
    </g>
  );
};
