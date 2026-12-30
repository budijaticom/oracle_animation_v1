import React from 'react';
import {pop, useT} from '../../../motion/anim';
import {Cert, P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

/** Beat 3 — is a motivation seminar actually important? */
export const Question: React.FC = () => {
  const t = useT();
  const q = pop(t, T.question, 0.45);
  const big = pop(t, T.penting, 0.45);
  const wobble = Math.sin(t * 3.2) * 3 * (t >= T.penting ? 1.8 : 1);
  const scale = (0.8 + 0.2 * q) * (1 + 0.14 * big);
  return (
    <Stage
      tone="paper"
      keys={[
        {t: T.question, x: 540, y: 900, zoom: 1.0},
        {t: T.penting, x: 660, y: 760, zoom: 1.1},
        {t: T.answer, x: 680, y: 740, zoom: 1.14},
      ]}
    >
      {/* participant holding the certificate, thinking */}
      <Peserta x={325} y={1100} scale={0.84} mood={t >= T.question + 0.2 ? 'curious' : 'neutral'} look={1} blink={(t + 1.4) % 3.4 < 0.12} />
      <Cert x={390} y={1250} scale={0.72} rot={-6} glow={0} />
      {/* big ink question mark */}
      <g transform={`translate(715 730) rotate(${wobble}) scale(${scale})`}>
        <text
          x={10}
          y={12}
          textAnchor="middle"
          fontFamily={theme.fonts.sans}
          fontWeight={900}
          fontSize={520}
          fill={fillFor(P.ink)}
          opacity={0.22}
        >
          ?
        </text>
        <text
          textAnchor="middle"
          fontFamily={theme.fonts.sans}
          fontWeight={900}
          fontSize={520}
          fill={fillFor(P.accent)}
          stroke={fillFor(P.ink)}
          strokeWidth={16}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          ?
        </text>
      </g>
      {/* small floating question sparks */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${880 - i * 60} ${470 + i * 150}) rotate(${12 - i * 16}) scale(${0.5 + 0.25 * big})`}>
          <text
            textAnchor="middle"
            fontFamily={theme.fonts.sans}
            fontWeight={900}
            fontSize={120}
            fill={fillFor(i === 1 ? P.teal : P.ink)}
            stroke={fillFor(P.paper)}
            strokeWidth={10}
            paintOrder="stroke"
          >
            ?
          </text>
        </g>
      ))}
      {/* "PENTING?" underline card pops on the question word */}
      {t >= T.penting ? (
        <g transform={`translate(540 1390) rotate(-2) scale(${0.7 + 0.3 * big})`} opacity={Math.min(1, big * 1.3)}>
          <rect x={-172} y={-48} width={344} height={96} rx={18} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={8} />
          <text y={18} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={60} fill={fillFor(P.ink)}>
            PENTING?
          </text>
        </g>
      ) : null}
    </Stage>
  );
};
