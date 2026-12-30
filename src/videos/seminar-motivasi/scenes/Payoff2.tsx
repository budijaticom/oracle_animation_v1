import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Check, Headline, P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

/** One real action card: tiny drawn good deed + check stamp. */
const ActionCard: React.FC<{index: number; x: number; y: number; scale: number; check: number}> = ({index, x, y, scale, check}) => {
  const rot = index === 0 ? -2.5 : index === 2 ? 2.5 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <rect x={-121} y={-156} width={258} height={328} rx={20} fill={fillFor(P.ink)} opacity={0.25} transform="translate(10 12)" />
      <rect x={-125} y={-160} width={258} height={328} rx={20} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={9} />
      <text y={-116} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={27} letterSpacing="0.5" fill={fillFor(P.grey)}>
        TINDAKAN {index + 1}
      </text>
      {/* drawings */}
      {index === 0 ? (
        // helping hands: one person lifting another up
        <g>
          <circle cx={-52} cy={-34} r={30} fill={fillFor('#f2bd91')} stroke={fillFor(P.ink)} strokeWidth={8} />
          <path d="M-102 52 Q-100 -2 -52 0 Q-10 0 -8 52 Z" fill={fillFor(P.teal)} stroke={fillFor(P.ink)} strokeWidth={8} />
          <circle cx={50} cy={-12} r={26} fill={fillFor('#f2bd91')} stroke={fillFor(P.ink)} strokeWidth={8} />
          <path d="M8 62 Q10 18 50 18 Q86 18 88 62 Z" fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={8} />
          <path d="M-16 6 Q18 -28 42 -12" fill="none" stroke={fillFor(P.ink)} strokeWidth={16} strokeLinecap="round" />
          <path d="M-16 6 Q18 -28 42 -12" fill="none" stroke={fillFor('#f2bd91')} strokeWidth={9} strokeLinecap="round" />
          <path d="M-72 -84 q10 -20 26 -22 M62 -62 q14 -12 28 -8" fill="none" stroke={fillFor(P.gold)} strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : index === 1 ? (
        // finishing the work: a page with a big check and a pencil
        <g>
          <rect x={-58} y={-68} width={112} height={136} rx={10} fill={fillFor(P.mint)} stroke={fillFor(P.ink)} strokeWidth={8} />
          <line x1={-34} y1={-36} x2={26} y2={-36} stroke={fillFor(P.ink)} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          <line x1={-34} y1={-10} x2={10} y2={-10} stroke={fillFor(P.ink)} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          <path d="M-26 20 L-6 42 L40 -14" fill="none" stroke={fillFor(P.accent)} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(58 34) rotate(32)">
            <rect x={-8} y={-58} width={17} height={86} fill={fillFor(P.gold)} stroke={fillFor(P.ink)} strokeWidth={6} />
            <polygon points="-8,28 9,28 0,48" fill={fillFor(P.ink)} />
          </g>
        </g>
      ) : (
        // caring: watering a small plant
        <g>
          <path d="M-28 58 L-38 -18 L38 -18 L28 58 Z" fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-10 -18 L-10 -66" stroke={fillFor(P.ink)} strokeWidth={10} strokeLinecap="round" />
          <path d="M-10 -50 Q-48 -84 -66 -52 Q-34 -40 -10 -50 Z" fill={fillFor(P.teal)} stroke={fillFor(P.ink)} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-10 -66 Q24 -100 54 -72 Q28 -48 -10 -66 Z" fill={fillFor(P.teal)} stroke={fillFor(P.ink)} strokeWidth={7} strokeLinejoin="round" />
          <path d="M58 -58 q-14 20 0 34 q14 -14 0 -34 Z" fill={fillFor(P.teal)} stroke={fillFor(P.ink)} strokeWidth={6} />
          <path d="M-62 -70 q4 10 0 18 M-76 -58 q4 10 0 18" fill="none" stroke={fillFor(P.gold)} strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      {/* stamped check seal */}
      {check > 0.01 ? (
        <g transform={`translate(74 112) scale(${0.7 + 0.3 * check})`} opacity={Math.min(1, check * 1.4)}>
          <circle r={38} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={7} />
          <Check x={0} y={2} scale={0.9} color={P.cream} width={13} progress={1} />
        </g>
      ) : null}
    </g>
  );
};

/** Payoff B — real change comes from how many good things we actually do. */
export const Payoff2: React.FC = () => {
  const t = useT();
  const cards = [T.tetapi, T.tetapi + 0.32, T.tetapi + 0.64];
  const checks = [T.banyakhal, T.banyakhal + 0.28, T.banyakhal + 0.56];
  const final = t >= T.lakukan;
  return (
    <Stage
      tone="paper"
      keys={[
        {t: T.tetapi, x: 540, y: 880, zoom: 1.0},
        {t: T.lakukan, x: 540, y: 840, zoom: 1.05},
        {t: 65.3, x: 540, y: 830, zoom: 1.07},
      ]}
    >
      {final ? (
        <Headline at={T.lakukan} y={132} size={90} color={P.accent} shadow={P.cream} rotate={-2}>
          TINDAKAN NYATA
        </Headline>
      ) : null}
      {cards.map((at, i) => {
        const s = pop(t, at, 0.4);
        if (s <= 0.01) return null;
        const checkP = prog(t, checks[i], checks[i] + 0.32);
        return (
          <ActionCard
            key={i}
            index={i}
            x={235 + i * 305}
            y={660}
            scale={s * (i === 1 ? 1.02 : 0.98)}
            check={checkP}
          />
        );
      })}
      {/* participant, happy, waving */}
      <Peserta
        x={540}
        y={1188}
        scale={0.66}
        mood={final ? 'happy' : 'neutral'}
        look={0}
        blink={(t + 1.5) % 3.2 < 0.12}
        wave={t >= T.lakukan + 0.2 ? 14 + Math.sin(t * 6) * 10 : undefined}
      />
      {/* little rays behind participant on the payoff */}
      {final
        ? [0, 1, 2, 3, 4].map((i) => {
            const a = -Math.PI / 2 + (i - 2) * 0.45;
            return (
              <line
                key={i}
                x1={540 + Math.cos(a) * 270}
                y1={1160 + Math.sin(a) * 270}
                x2={540 + Math.cos(a) * 320}
                y2={1160 + Math.sin(a) * 320}
                stroke={fillFor(P.gold)}
                strokeWidth={11}
                strokeLinecap="round"
                opacity={0.85}
              />
            );
          })
        : null}
    </Stage>
  );
};
