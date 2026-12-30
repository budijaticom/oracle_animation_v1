import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Cert, Check, P, Stage, Underline} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

/** Beat 13 — pick one lesson out of the pile. */
export const OneLesson: React.FC = () => {
  const t = useT();
  const card = pop(t, T.ambil, 0.45);
  const focus = pop(t, T.pelajaran, 0.4);
  const away = prog(t, T.ambil + 0.1, T.ambil + 0.8);
  const fadeOthers = 1 - 0.65 * away;
  return (
    <Stage
      tone="paper"
      keys={[
        {t: T.ambil, x: 520, y: 850, zoom: 1.02},
        {t: T.pelajaran, x: 540, y: 780, zoom: 1.12},
        {t: T.terapkan, x: 540, y: 770, zoom: 1.16},
      ]}
    >
      {/* other certificates drop away behind the chosen card */}
      {[
        {x: 170, y: 1020, r: -12},
        {x: 905, y: 1000, r: 10},
        {x: 240, y: 1320, r: 8},
        {x: 850, y: 1310, r: -9},
      ].map((c, i) => (
        <g key={i} transform={`translate(${c.x + (i % 2 ? 40 : -40) * away} ${c.y + 160 * away}) rotate(${c.r + 10 * away})`} opacity={fadeOthers}>
          <Cert x={0} y={0} scale={0.5} dim />
        </g>
      ))}
      {/* reaching arm from the left holding the one chosen card */}
      <g>
        <path d="M-40 990 L172 900" stroke={fillFor(P.ink)} strokeWidth={104} strokeLinecap="round" />
        <path d="M-40 990 L172 900" stroke={fillFor(P.teal)} strokeWidth={78} strokeLinecap="round" />
        <circle cx={205} cy={886} r={55} fill={fillFor('#f2bd91')} stroke={fillFor(P.ink)} strokeWidth={11} />
      </g>
      {/* the one lesson card */}
      <g transform={`translate(556 760) rotate(-3) scale(${0.78 + 0.22 * card + 0.03 * focus})`} opacity={Math.min(1, card * 1.5)}>
        <rect x={-292} y={-336} width={600} height={688} rx={24} fill={fillFor(P.ink)} opacity={0.25} transform="translate(14 16)" />
        <rect x={-292} y={-336} width={600} height={688} rx={24} fill={fillFor(P.cream)} stroke={fillFor(P.accent)} strokeWidth={14} />
        {[-200, -60, 80, 220].map((y) => (
          <line key={y} x1={-230} y1={y} x2={230} y2={y} stroke={fillFor(P.ink)} strokeWidth={3} opacity={0.1} />
        ))}
        <text y={8} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={270} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={12} strokeLinejoin="round" paintOrder="stroke">
          1
        </text>
        <text y={150} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={66} fill={fillFor(P.ink)}>
          PELAJARAN
        </text>
        <Underline x={0} y={202} w={380} color={P.accent} progress={prog(t, T.pelajaran, T.pelajaran + 0.5)} />
        {/* little check seal */}
        <g transform="translate(224 250) scale(0.9)">
          <circle r={42} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={7} />
          <Check x={0} y={2} scale={1} color={P.cream} width={13} progress={1} />
        </g>
      </g>
    </Stage>
  );
};
