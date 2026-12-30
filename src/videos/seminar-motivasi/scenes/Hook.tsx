import React from 'react';
import {Presenter} from '../../../characters/Presenter';
import {pop, useT} from '../../../motion/anim';
import {Cert, Flame, P, Peserta, Stage} from '../kit';
import {T, mouth} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

/** Beat 1 — seminar hall, then the afterglow: glowing certificate and a bright door ahead. */
export const Hook: React.FC = () => {
  const t = useT();
  const bara = pop(t, T.bara, 0.5);
  const dream = pop(t, T.siap, 0.5);
  const flameWobble = Math.sin(t * 8) * 4;
  return (
    <Stage
      tone="paper"
      keys={[
        {t: 0, x: 540, y: 900, zoom: 1.0},
        {t: T.bara, x: 600, y: 900, zoom: 1.06},
        {t: T.tapi, x: 600, y: 860, zoom: 1.1},
      ]}
    >
      {/* stage banner */}
      <g transform="translate(540 245)">
        <rect x={-382 + 8} y={-62 + 9} width={764} height={124} rx={16} fill={fillFor(P.ink)} opacity={0.3} />
        <rect x={-382} y={-62} width={764} height={124} rx={16} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={8} />
        <text y={22} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={64} letterSpacing="2" fill={fillFor(P.cream)}>
          SEMINAR MOTIVASI
        </text>
      </g>
      {/* stage light rays behind banner */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={260 + i * 140}
          y1={340}
          x2={150 + i * 195}
          y2={430}
          stroke={fillFor(P.gold)}
          strokeWidth={12}
          opacity={0.45}
          strokeLinecap="round"
        />
      ))}
      {/* stage floor */}
      <rect x={0} y={1000} width={1080} height={26} fill={fillFor(P.ink)} opacity={0.85} />
      {/* speaker behind lectern */}
      <g transform="translate(360 905) scale(0.52)">
        <Presenter open={mouth(t)} blink={(t + 0.4) % 2.8 < 0.12} />
      </g>
      <g transform="translate(360 1008)">
        <rect x={-130} y={0} width={260} height={42} rx={8} fill={fillFor(P.ink)} />
        <rect x={-104} y={42} width={208} height={170} fill={fillFor(P.teal)} stroke={fillFor(P.ink)} strokeWidth={8} />
        <rect x={-64} y={22} width={128} height={24} rx={8} fill={fillFor(P.accent)} />
      </g>
      {/* main participant in the front row */}
      <Peserta x={770} y={1120} scale={0.86} mood={t < T.bara ? 'happy' : 'happy'} look={-1} blink={(t + 1.1) % 3.2 < 0.12} wave={t > T.bara ? 14 + Math.sin(t * 7) * 10 : undefined} />
      {/* certificate in hand */}
      <Cert x={555} y={1255} scale={0.62} rot={-9} glow={bara} />
      {/* flame of motivation growing over the certificate */}
      {bara > 0.01 ? (
        <g transform="translate(555 1170) scale(0.62)">
          <Flame y={-((0.45 + 0.55 * bara) * 110)} scale={0.55 + 0.55 * bara} wobble={flameWobble} dim={0.4 + 0.6 * bara} />
        </g>
      ) : null}
      {/* spark lines around the flame */}
      {bara > 0.2
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const a = (Math.PI * 2 * i) / 6;
            const r1 = 100 + 10 * Math.sin(t * 6 + i);
            const r2 = r1 + 38 * bara;
            return (
              <line
                key={i}
                x1={555 + Math.cos(a) * r1}
                y1={1085 + Math.sin(a) * r1}
                x2={555 + Math.cos(a) * r2}
                y2={1085 + Math.sin(a) * r2}
                stroke={fillFor(P.accent)}
                strokeWidth={9}
                strokeLinecap="round"
                opacity={0.8 * bara}
              />
            );
          })
        : null}
      {/* imagined bright future: thought bubble with an open door and a path */}
      {dream > 0.01 ? (
        <g transform={`translate(300 610) scale(${0.6 + 0.4 * dream})`} opacity={Math.min(1, dream * 1.4)}>
          <circle cx={-178} cy={112} r={22} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={7} />
          <circle cx={-126} cy={156} r={15} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={7} />
          <ellipse cx={0} cy={0} rx={250} ry={152} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={9} />
          <ellipse cx={0} cy={0} rx={230} ry={132} fill={fillFor(P.mint)} />
          {/* sun */}
          <circle cx={-118} cy={-38} r={40} fill={fillFor(P.gold)} stroke={fillFor(P.ink)} strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = (Math.PI * 2 * i) / 7;
            return (
              <line
                key={i}
                x1={-118 + Math.cos(a) * 54}
                y1={-38 + Math.sin(a) * 54}
                x2={-118 + Math.cos(a) * 72}
                y2={-38 + Math.sin(a) * 72}
                stroke={fillFor(P.gold)}
                strokeWidth={8}
                strokeLinecap="round"
              />
            );
          })}
          {/* winding path to an open orange door */}
          <path d="M-190 116 Q-90 76 -50 112 Q0 60 70 96 L128 74" fill="none" stroke={fillFor(P.ink)} strokeWidth={10} strokeDasharray="18 18" strokeLinecap="round" />
          <g transform="translate(128 20)">
            <rect x={-44} y={-74} width={88} height={128} rx={6} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={7} />
            <rect x={-34} y={-64} width={68} height={108} rx={4} fill={fillFor(P.gold)} />
            <polygon points="-34,-64 -8,-64 -8,44 -34,44" fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={5} />
          </g>
          {/* small "ready" rays */}
          <path d="M-30 -112 q0 -28 26 -34 M40 -108 q14 -22 44 -18" fill="none" stroke={fillFor(P.accent)} strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : null}
      {/* confetti sparks at the seminar */}
      {bara > 0.3
        ? [
            {x: 630, y: 760, c: P.gold},
            {x: 880, y: 820, c: P.teal},
            {x: 760, y: 700, c: P.accent},
            {x: 950, y: 1010, c: P.gold},
          ].map((d, i) => (
            <rect
              key={i}
              x={d.x + Math.sin(t * 4 + i) * 10}
              y={d.y + ((t * 70 + i * 47) % 90) - 40}
              width={18}
              height={18}
              fill={fillFor(d.c)}
              stroke={fillFor(P.ink)}
              strokeWidth={4}
              transform={`rotate(${t * 120 + i * 40} ${d.x} ${d.y})`}
              opacity={0.85}
            />
          ))
        : null}
    </Stage>
  );
};
