import React from 'react';
import {Presenter} from '../../../characters/Presenter';
import {pop, prog, useT} from '../../../motion/anim';
import {P, Peserta, Stage} from '../kit';
import {T, mouth} from '../timing';
import {fillFor} from '../../../styles/gradient';

/** Beat 7 — hearing someone else's experience. */
export const Others: React.FC = () => {
  const t = useT();
  const bubble = pop(t, T.mendengar + 0.1, 0.45);
  const draw = prog(t, T.mendengar + 0.2, T.orangLain + 0.25);
  const wave = (i: number) => 0.35 + 0.65 * Math.max(0, Math.sin(t * 4 - i * 0.8));
  return (
    <Stage
      tone="paper"
      keys={[
        {t: T.mendengar, x: 540, y: 900, zoom: 1.0},
        {t: T.menyadari, x: 550, y: 860, zoom: 1.06},
      ]}
    >
      {/* mentor on the left, telling his story */}
      <g transform="translate(268 1010) scale(0.64)">
        <Presenter open={mouth(t)} blink={(t + 0.5) % 3.0 < 0.12} />
      </g>
      {/* participant on the right, listening */}
      <Peserta x={810} y={1080} scale={0.76} mood="curious" look={-1} blink={(t + 1.6) % 3.2 < 0.12} />
      {/* speech bubble with a small mountain journey */}
      {bubble > 0.01 ? (
        <g transform={`translate(540 555) scale(${0.72 + 0.28 * bubble}) rotate(-2)`} opacity={Math.min(1, bubble * 1.4)}>
          <path d="M-140 160 L-200 242 L-96 176 Z" fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-282} y={-178} width={564} height={340} rx={36} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={10} />
          <path d="M-250 132 L-160 -40 L-96 70 L-38 -42 L64 132 Z" fill={fillFor(P.teal)} stroke={fillFor(P.ink)} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-76 132 Q-26 88 -36 42 Q-44 6 -8 -12" fill="none" stroke={fillFor(P.cream)} strokeWidth={22} strokeLinecap="round" strokeDasharray={230} strokeDashoffset={230 * (1 - draw)} />
          {/* flag at the top of the climb */}
          <line x1={-12} y1={-12} x2={-12} y2={-78} stroke={fillFor(P.ink)} strokeWidth={8} strokeLinecap="round" />
          <path d="M-12 -78 L44 -62 L-12 -44 Z" fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={6} strokeLinejoin="round" />
          {/* tiny climber/mentor dot on the trail */}
          <circle cx={-8} cy={-14} r={18} fill={fillFor(P.gold)} stroke={fillFor(P.ink)} strokeWidth={7} opacity={draw > 0.8 ? 1 : 0} />
          {/* sun */}
          <circle cx={196} cy={-104} r={38} fill={fillFor(P.gold)} stroke={fillFor(P.ink)} strokeWidth={7} />
        </g>
      ) : null}
      {/* sound waves from the mentor */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M ${392 + i * 30} ${910 - i * 22} q ${26 + i * 8} ${22 + i * 10} 0 ${44 + i * 20}`}
          fill="none"
          stroke={fillFor(P.accent)}
          strokeWidth={9}
          strokeLinecap="round"
          opacity={wave(i) * (t >= T.mendengar && t < T.menyadari ? 1 : 0)}
        />
      ))}
    </Stage>
  );
};
