import React from 'react';
import {pop, useT} from '../../../motion/anim';
import {P, Peserta, Pin, Stage, Underline} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

/** Beat 9 — one thing to remember. Deliberately still, pinned-card beat. */
export const OneThing: React.FC = () => {
  const t = useT();
  const slam = pop(t, T.namun, 0.42);
  const pin = pop(t, T.namun + 0.05, 0.35);
  const line = t >= T.ingat ? 1 : 0;
  return (
    <Stage tone="paper">
      {/* big pinned note */}
      <g transform={`translate(540 760) rotate(-2.5) scale(${0.8 + 0.2 * slam})`} opacity={Math.min(1, slam * 1.5)}>
        <rect x={-306} y={-256} width={632} height={532} rx={18} fill={fillFor(P.ink)} opacity={0.26} transform="translate(14 16)" />
        <rect x={-320} y={-270} width={632} height={532} rx={18} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={11} />
        {/* ruled lines on the card */}
        {[60, 120, 180].map((y) => (
          <line key={y} x1={-250} y1={y - 30} x2={250} y2={y - 30} stroke={fillFor(P.ink)} strokeWidth={3} opacity={0.15} />
        ))}
        <text y={-10} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={210} letterSpacing="-8" fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">
          1 HAL
        </text>
        <text y={120} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={fillFor(P.ink)}>
          YANG PERLU DIINGAT
        </text>
        <Underline x={0} y={166} w={420} color={P.accent} progress={line} />
      </g>
      <g transform={`translate(540 506) scale(${pin})`}>
        <Pin x={0} y={0} />
      </g>
      {/* participant stands attentive, still */}
      <Peserta x={828} y={1215} scale={0.6} mood="curious" look={-1} blink={(t + 2.1) % 3.3 < 0.12} />
      {/* tiny pin hole mark on the paper */}
      <circle cx={228} cy={972} r={7} fill={fillFor(P.ink)} opacity={0.25} />
    </Stage>
  );
};
