import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Check, Headline, P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

const COLS = [402, 554, 706, 858];
const ROWS = [620, 772];

/** Beat 14 — apply it in life and keep going consistently, 7 days in a row. */
export const Apply: React.FC = () => {
  const t = useT();
  const gridIn = t >= T.terapkan;
  const title1 = t >= T.terapkan && t < T.konsisten;
  const title2 = t >= T.konsisten;
  const wave = Math.sin(t * 2.2) * 2;
  return (
    <Stage
      tone="mint"
      keys={[
        {t: T.terapkan, x: 480, y: 900, zoom: 1.04},
        {t: T.konsisten, x: 570, y: 860, zoom: 1.08},
        {t: T.karena, x: 610, y: 840, zoom: 1.1},
      ]}
    >
      {title1 ? (
        <Headline at={T.terapkan + 0.05} y={140} size={92} color={P.ink} shadow={P.cream} rotate={-1.5}>
          TERAPKAN
        </Headline>
      ) : null}
      {title2 ? (
        <Headline at={T.konsisten} y={140} size={76} color={P.ink} shadow={P.cream} rotate={-1}>
          7 HARI KONSISTEN
        </Headline>
      ) : null}
      {/* 7-day action grid: 4 + 3 boxes */}
      {gridIn
        ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const cx = row === 0 ? COLS[col] : [478, 630, 782][col];
            const cy = ROWS[row];
            const s = pop(t, T.kehidupan + i * 0.06, 0.3);
            const checkStart = T.lakukanKonsisten + 0.08 + i * 0.17;
            const checkP = prog(t, checkStart, checkStart + 0.3);
            const lit = checkP > 0.05;
            return (
              <g key={i} transform={`translate(${cx} ${cy}) scale(${0.7 + 0.3 * s})`} opacity={Math.min(1, s * 1.5)}>
                <rect x={-61} y={-61} width={130} height={130} rx={20} fill={fillFor(P.ink)} opacity={0.2} transform="translate(6 8)" />
                <rect
                  x={-65}
                  y={-65}
                  width={130}
                  height={130}
                  rx={20}
                  fill={fillFor(lit ? '#f7e3bd' : P.cream)}
                  stroke={fillFor(P.ink)}
                  strokeWidth={8}
                />
                <text x={-46} y={-34} fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill={fillFor(P.grey)}>
                  {i + 1}
                </text>
                {lit ? <Check x={6} y={10} scale={1.15} color={P.accent} width={16} progress={checkP} /> : null}
              </g>
            );
          })
        : null}
      {/* desk bar and participant ticking off the grid */}
      <g>
        <rect x={80} y={1376} width={920} height={56} rx={12} fill={fillFor(P.ink)} />
        <rect x={80} y={1432} width={920} height={18} rx={6} fill={fillFor(P.accentDark)} />
        <rect x={140} y={1450} width={46} height={280} fill={fillFor(P.ink)} />
        <rect x={894} y={1450} width={46} height={280} fill={fillFor(P.ink)} />
      </g>
      <Peserta
        x={252}
        y={1172}
        scale={0.65}
        mood={t >= T.lakukanKonsisten + 0.5 ? 'happy' : 'curious'}
        look={1}
        blink={(t + 0.8) % 3.1 < 0.12}
        wave={t >= T.lakukanKonsisten + 1.1 ? 12 + Math.sin(t * 6) * 10 : undefined}
      />
      {/* small lesson card leaning on the desk, now just a tool */}
      <g transform={`translate(860 1260) rotate(${6 + wave})`}>
        <rect x={-74} y={-92} width={148} height={184} rx={12} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={7} />
        <text y={-38} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={24} fill={fillFor(P.accent)}>
          1 PELAJARAN
        </text>
        <rect x={-42} y={-10} width={34} height={34} rx={6} fill="none" stroke={fillFor(P.ink)} strokeWidth={6} />
        <Check x={-25} y={8} scale={0.6} color={P.accent} width={13} progress={1} />
        <line x1={6} y1={8} x2={46} y2={8} stroke={fillFor(P.ink)} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
        <line x1={-42} y1={48} x2={42} y2={48} stroke={fillFor(P.ink)} strokeWidth={7} strokeLinecap="round" opacity={0.35} />
      </g>
    </Stage>
  );
};
