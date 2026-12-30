import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {fillFor} from '../../../styles/gradient';

const StarBurst: React.FC<{x: number; y: number; scale: number; rot: number}> = ({x, y, scale, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <path
      d="M0 -78 L23 -24 L80 -24 L34 10 L52 66 L0 34 L-52 66 L-34 10 L-80 -24 L-23 -24 Z"
      fill={fillFor(P.gold)}
      stroke={fillFor(P.ink)}
      strokeWidth={8}
      strokeLinejoin="round"
    />
    <circle cx={-14} cy={-10} r={8} fill={fillFor(P.cream)} opacity={0.8} />
  </g>
);

/** Beat 8 — the mirror reveals a potential that was being ignored. */
export const Potential: React.FC = () => {
  const t = useT();
  const lift = prog(t, T.menyadari + 0.1, T.menyadari + 0.95);
  const star = pop(t, T.menyadari + 0.45, 0.55);
  const bright = t >= T.abaikan ? 1 : 0.55 + 0.45 * lift;
  const clothX = 300 * lift;
  const clothY = 180 * lift;
  const sparkle = 0.7 + 0.3 * Math.sin(t * 5);
  return (
    <Stage
      tone="mint"
      keys={[
        {t: T.menyadari, x: 520, y: 900, zoom: 1.0},
        {t: T.abaikan, x: 600, y: 780, zoom: 1.1},
        {t: T.namun, x: 620, y: 760, zoom: 1.14},
      ]}
    >
      {/* main participant on the left, facing the mirror */}
      <Peserta
        x={245}
        y={1100}
        scale={0.78}
        mood={t >= T.abaikan ? 'surprised' : 'curious'}
        look={1}
        blink={(t + 1.2) % 3.4 < 0.12}
      />
      {/* standing mirror with reflection */}
      <g>
        <rect x={444} y={274} width={532} height={880} rx={44} fill={fillFor(P.ink)} opacity={0.22} />
        <rect x={430} y={256} width={532} height={880} rx={44} fill={fillFor(P.gold)} stroke={fillFor(P.ink)} strokeWidth={14} />
        <clipPath id="pot-mirror">
          <rect x={462} y={288} width={468} height={816} rx={28} />
        </clipPath>
        <g clipPath="url(#pot-mirror)">
          <rect x={462} y={288} width={468} height={816} fill={fillFor('#d7e7dc')} />
          {/* reflection of the participant, flipped */}
          <g transform="translate(700 900) scale(-0.7 0.7)">
            <Peserta x={0} y={0} scale={1} mood={t >= T.abaikan ? 'happy' : 'neutral'} look={1} blink={(t + 0.4) % 3.0 < 0.12} />
          </g>
          {/* the hidden star lifts out of the reflection */}
          {star > 0.01 ? (
            <g opacity={Math.min(1, star * 1.5)}>
              <circle cx={700} cy={610 - 130 * lift} r={170 * star} fill={fillFor(P.gold)} opacity={0.22 * bright * sparkle} />
              <StarBurst x={700} y={610 - 130 * lift} scale={star * (0.72 + 0.28 * bright)} rot={Math.sin(t * 2) * 8} />
              {[0, 1, 2, 3].map((i) => {
                const a = (Math.PI * 2 * i) / 4 + t * 0.6;
                return (
                  <line
                    key={i}
                    x1={700 + Math.cos(a) * 120}
                    y1={610 - 130 * lift + Math.sin(a) * 120}
                    x2={700 + Math.cos(a) * 160}
                    y2={610 - 130 * lift + Math.sin(a) * 160}
                    stroke={fillFor(P.gold)}
                    strokeWidth={10}
                    strokeLinecap="round"
                    opacity={bright * sparkle}
                  />
                );
              })}
            </g>
          ) : null}
          {/* glass shine */}
          <path d="M500 1000 L660 320 M560 1040 L690 460" stroke={fillFor(P.cream)} strokeWidth={16} opacity={0.18} strokeLinecap="round" />
        </g>
        {/* dusty cloth sliding off the mirror */}
        {lift < 1 ? (
          <g transform={`translate(${clothX} ${clothY})`} opacity={1 - lift * 0.75}>
            <path d="M416 250 Q540 206 666 250 L1000 470 L972 1152 Q840 1096 706 1142 Q560 1090 420 1138 Z" fill={fillFor(P.grey)} stroke={fillFor(P.ink)} strokeWidth={10} strokeLinejoin="round" />
            <path d="M520 300 q-24 350 -10 800 M620 288 q10 380 2 820 M760 360 q14 330 20 770" fill="none" stroke={fillFor(P.ink)} strokeWidth={6} opacity={0.35} />
            {/* dust puffs as the cloth lifts */}
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={310 - i * 42 + lift * 120} cy={640 + i * 80} r={18 + i * 4} fill={fillFor(P.cream)} opacity={0.7 * lift} />
            ))}
          </g>
        ) : null}
      </g>
      {/* sparkles around the revealed star */}
      {star > 0.4
        ? [
            {x: 505, y: 470},
            {x: 895, y: 500},
            {x: 610, y: 390},
          ].map((d, i) => (
            <g key={i} transform={`translate(${d.x} ${d.y}) scale(${0.5 * star * (0.8 + 0.2 * Math.sin(t * 4 + i))})`}>
              <path d="M0 -36 L8 -8 L36 0 L8 8 L0 36 L-8 8 L-36 0 L-8 -8 Z" fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={5} />
            </g>
          ))
        : null}
    </Stage>
  );
};
