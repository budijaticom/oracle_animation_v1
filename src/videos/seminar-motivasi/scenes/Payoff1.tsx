import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Cert, P, Stage, Tag} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

/** Payoff A — change does not start from how many seminars you attended. */
export const Payoff1: React.FC = () => {
  const t = useT();
  const meter = pop(t, T.perubahan, 0.45);
  const cross = prog(t, T.ikuti, T.ikuti + 0.65);
  const count = pop(t, T.banyakseminar, 0.4);
  const dimStack = t >= T.ikuti;
  const wobble = Math.sin(t * 2) * 1.5;
  return (
    <Stage
      tone="paper"
      keys={[
        {t: T.karena, x: 520, y: 880, zoom: 1.0},
        {t: T.banyakseminar, x: 600, y: 840, zoom: 1.1},
        {t: T.tetapi, x: 650, y: 830, zoom: 1.14},
      ]}
    >
      {/* tall stack of old seminar certificates */}
      <g transform={`rotate(${wobble} 300 800)`} opacity={dimStack ? 0.5 : 1}>
        {Array.from({length: 6}).map((_, i) => (
          <Cert
            key={i}
            x={300 + (i % 2 ? 16 : -16)}
            y={1080 - i * 88}
            scale={0.58}
            rot={(i % 2 ? 6 : -5) + (i - 2.5) * 1}
            label="SERTIFIKAT"
          />
        ))}
        <Tag x={300} y={452} text="SEMINAR" fill={P.teal} color={P.cream} size={32} rot={-3} />
      </g>
      {/* big seminar count */}
      <g transform={`translate(300 300) scale(${0.6 + 0.4 * count})`} opacity={Math.min(1, count * 1.4)}>
        <text textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={150} fill={fillFor(P.ink)} stroke={fillFor(P.cream)} strokeWidth={18} paintOrder="stroke">
          ×6
        </text>
      </g>
      {/* red X over the certificate stack */}
      {cross > 0 ? (
        <g>
          <line x1={175} y1={540} x2={430} y2={1130} stroke={fillFor(P.accent)} strokeWidth={30} strokeLinecap="round" strokeDasharray={660} strokeDashoffset={660 * (1 - cross)} />
          <line x1={430} y1={540} x2={175} y2={1130} stroke={fillFor(P.accent)} strokeWidth={30} strokeLinecap="round" strokeDasharray={660} strokeDashoffset={660 * (1 - cross)} />
        </g>
      ) : null}
      {/* life-change meter stuck at zero */}
      <g transform={`translate(760 790) scale(${0.78 + 0.22 * meter})`} opacity={Math.min(1, meter * 1.4)}>
        <rect x={-190} y={-220} width={420} height={440} rx={26} fill={fillFor(P.ink)} opacity={0.24} transform="translate(12 14)" />
        <rect x={-210} y={-230} width={420} height={440} rx={26} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={10} />
        <text y={-148} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={fillFor(P.ink)}>
          PERUBAHAN
        </text>
        <text y={-98} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={fillFor(P.ink)}>
          HIDUP
        </text>
        {/* empty progress bar */}
        <rect x={-148} y={-48} width={296} height={56} rx={28} fill={fillFor(P.mint)} stroke={fillFor(P.ink)} strokeWidth={8} />
        <rect x={-140} y={-40} width={14} height={40} rx={7} fill={fillFor(P.accent)} />
        {/* flat line graph */}
        <path d="M-140 120 L140 120" stroke={fillFor(P.ink)} strokeWidth={8} strokeLinecap="round" opacity={0.25} />
        <path d="M-140 120 L140 120" stroke={fillFor(P.accent)} strokeWidth={10} strokeLinecap="round" strokeDasharray={280} strokeDashoffset={0} />
        <text y={178} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={52} fill={fillFor(P.grey)}>
          0
        </text>
      </g>
    </Stage>
  );
};
