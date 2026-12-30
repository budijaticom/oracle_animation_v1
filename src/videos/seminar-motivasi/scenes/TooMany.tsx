import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Cert, Desk, Headline, P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {fillFor} from '../../../styles/gradient';

const STACK_TIMES = [T.jadi, T.jadi + 0.45, T.jadi + 0.9, T.jadi + 1.35, T.sertifikat, T.sertifikat + 0.45];

const QuoteBubble: React.FC<{x: number; y: number; scale: number; rot: number; fill: string}> = ({x, y, scale, rot, fill}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-108} y={-66} width={216} height={132} rx={26} fill={fillFor(fill)} stroke={fillFor(P.ink)} strokeWidth={8} />
    <path d="M-34 66 L-58 106 L4 66 Z" fill={fillFor(fill)} stroke={fillFor(P.ink)} strokeWidth={8} strokeLinejoin="round" />
    <text x={-62} y={22} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={86} fill={fillFor(P.accent)}>
      “
    </text>
    <line x1={-18} y1={-14} x2={60} y2={-14} stroke={fillFor(P.ink)} strokeWidth={9} strokeLinecap="round" />
    <line x1={-18} y1={18} x2={36} y2={18} stroke={fillFor(P.ink)} strokeWidth={9} strokeLinecap="round" opacity={0.55} />
  </g>
);

/** Beat 12 — don't just pile up certificates and inspiring quotes. */
export const TooMany: React.FC = () => {
  const t = useT();
  const strike = prog(t, T.kata + 0.45, T.kata + 0.95);
  const bubbles = [T.kata, T.kata + 0.22, T.kata + 0.44];
  const bubblePos = [
    {x: 845, y: 770, rot: 7, fill: P.mint},
    {x: 858, y: 540, rot: -6, fill: P.gold},
    {x: 430, y: 470, rot: -9, fill: P.mint},
  ];
  const worried = t >= T.kata || t >= T.sertifikat;
  return (
    <Stage
      tone="paper"
      keys={[
        {t: T.jadi, x: 480, y: 760, zoom: 1.14},
        {t: T.sertifikat, x: 520, y: 800, zoom: 1.08},
        {t: T.kata, x: 540, y: 860, zoom: 1.02},
        {t: T.ambil, x: 540, y: 880, zoom: 1.0},
      ]}
    >
      {/* participant behind the desk, watching the pile grow */}
      <Peserta
        x={268}
        y={1190}
        scale={0.68}
        mood={worried ? 'sad' : 'curious'}
        look={1}
        blink={(t + 1.3) % 3.2 < 0.12}
      />
      {/* growing stack of seminar certificates */}
      {STACK_TIMES.map((at, i) => {
        const s = pop(t, at, 0.36);
        if (s <= 0.01) return null;
        const wobble = Math.sin(t * 2.2 + i) * 2;
        return (
          <Cert
            key={i}
            x={668 + (i % 2 ? 14 : -14)}
            y={1055 - i * 88 - (1 - s) * 90}
            scale={0.56 * (0.6 + 0.4 * s)}
            rot={(i % 2 ? 6 : -5) + wobble}
          />
        );
      })}
      {/* inspiring quote bubbles multiplying */}
      {bubbles.map((at, i) => {
        const s = pop(t, at, 0.35);
        if (s <= 0.01) return null;
        const p = bubblePos[i];
        return <QuoteBubble key={i} x={p.x} y={p.y} rot={p.rot} fill={p.fill} scale={s} />;
      })}
      <Desk x={540} y={1215} w={820} laptop={false} mug={false} />
      {/* red strike over the pile */}
      {strike > 0 ? (
        <g>
          <line x1={545} y1={470} x2={795} y2={1090} stroke={fillFor(P.accent)} strokeWidth={28} strokeLinecap="round" strokeDasharray={720} strokeDashoffset={720 * (1 - strike)} />
          <line x1={795} y1={470} x2={545} y2={1090} stroke={fillFor(P.accent)} strokeWidth={28} strokeLinecap="round" strokeDasharray={720} strokeDashoffset={720 * (1 - strike)} />
        </g>
      ) : null}
      <Headline at={T.kata + 0.45} y={126} size={84} color={P.accent} shadow={P.cream} rotate={-2}>
        JANGAN CUMA
      </Headline>
    </Stage>
  );
};
