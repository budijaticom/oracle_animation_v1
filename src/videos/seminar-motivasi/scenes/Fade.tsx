import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Cert, Desk, P, Peserta, Pin, Stage} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

const DAYS = ['HARI 1', 'HARI 2', 'HARI 3'];

/** Beat 2 — a few days later everything is back to normal. */
export const Fade: React.FC = () => {
  const t = useT();
  // calendar flips one day at a time after "beberapa hari kemudian"
  const dayF = prog(t, T.hari, T.hari + 1.9);
  const day = Math.min(2, Math.floor(dayF * 3));
  const dayPop = pop(t, T.hari + day * 0.62, 0.35);
  // mood drains as the days pass
  const drained = t >= T.biasa;
  const mood = t < T.hari ? 'happy' : drained ? 'sad' : 'neutral';
  // flame shrinks to an ember and a thin curl of smoke
  const ember = drained ? 0.18 : 0.42 - 0.2 * dayF;
  return (
    <Stage
      tone="mint"
      keys={[
        {t: T.tapi, x: 610, y: 760, zoom: 1.16},
        {t: T.hari, x: 560, y: 840, zoom: 1.1},
        {t: T.biasa, x: 540, y: 900, zoom: 1.02},
        {t: T.question - 0.2, x: 540, y: 920, zoom: 1.0},
      ]}
    >
      {/* calendar on the left wall */}
      <g transform="translate(265 455)">
        <rect x={-146} y={-166} width={292} height={332} rx={16} fill={fillFor(P.ink)} opacity={0.24} />
        <rect x={-154} y={-174} width={292} height={332} rx={16} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={9} />
        <rect x={-154} y={-174} width={292} height={68} rx={16} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={9} />
        {[-82, 0, 82].map((x) => (
          <g key={x}>
            <rect x={x - 13} y={-206} width={26} height={58} rx={12} fill={fillFor(P.ink)} />
            <circle cx={x} cy={-178} r={11} fill={fillFor(P.gold)} />
          </g>
        ))}
        <g transform={`translate(0 26) scale(${0.86 + 0.14 * dayPop})`}>
          <text y={34} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={72} fill={fillFor(P.ink)}>
            {DAYS[day]}
          </text>
        </g>
        {/* little week dots */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={-90 + i * 30} cy={122} r={9} fill={fillFor(i <= day ? P.accent : P.ink)} opacity={i <= day ? 1 : 0.18} />
        ))}
      </g>
      {/* certificate pinned on the wall, slowly losing its glow */}
      <g>
        <Pin x={872} y={352} />
        <Cert x={872} y={500} scale={0.56} rot={6} glow={0.25 * (1 - dayF)} />
        {t < T.biasa ? (
          <g transform={`translate(872 ${392 + 26 * dayF}) scale(${ember * 1.3})`}>
            <path d="M0 58 C-46 54 -60 4 -38 -36 C-30 -8 -18 -10 -16 -34 C-10 -74 4 -96 14 -124 C32 -80 58 -58 50 -6 C60 14 48 54 0 58 Z" fill={fillFor(P.accent)} opacity={0.9 - 0.45 * dayF} stroke={fillFor(P.ink)} strokeWidth={7} />
          </g>
        ) : null}
        {/* smoke curl after flame dies */}
        {t >= T.biasa ? (
          <path
            d={`M872 424 q ${20 + 12 * Math.sin(t * 2)} 26 0 48 q -20 24 2 50`}
            fill="none"
            stroke={fillFor(P.grey)}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.55 * prog(t, T.biasa, T.biasa + 0.6)}
          />
        ) : null}
      </g>
      {/* desk and participant */}
      <Peserta
        x={500}
        y={1185}
        scale={0.78}
        mood={mood}
        look={drained ? -0.4 : -1}
        blink={(t + 0.6) % 3.1 < 0.12}
      />
      <Desk x={540} y={1225} w={760} laptop mug />
      {/* coffee steam drifts */}
      <g opacity={0.6}>
        <path d="M780 1130 q 12 -22 0 -44" fill="none" stroke={fillFor(P.grey)} strokeWidth={7} strokeLinecap="round" />
      </g>
    </Stage>
  );
};
