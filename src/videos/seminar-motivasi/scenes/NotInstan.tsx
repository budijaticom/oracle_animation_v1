import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Check, Headline, P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {theme} from '../../../theme';
import {fillFor} from '../../../styles/gradient';

/** Beat 5 — a seminar is not an instant-success vending machine. */
export const NotInstan: React.FC = () => {
  const t = useT();
  const machineIn = pop(t, T.bukan, 0.45);
  const pressed = t >= T.instan - 0.15;
  const popOut = pop(t, T.instan + 0.15, 0.45);
  const cross = prog(t, T.instan + 0.3, T.instan + 0.75);
  const buttonY = pressed ? 14 : 0;
  return (
    <Stage
      tone="paper"
      keys={[
        {t: T.bukan, x: 500, y: 880, zoom: 1.04},
        {t: T.instan - 0.4, x: 540, y: 830, zoom: 1.12},
        {t: T.instan + 0.8, x: 540, y: 900, zoom: 1.0},
        {t: T.tempat, x: 540, y: 920, zoom: 1.02},
      ]}
    >
      <Headline at={T.instan + 0.35} y={128} size={84} color={P.accent} shadow={P.cream} rotate={-2}>
        BUKAN INSTAN
      </Headline>
      {/* participant pressing the big button */}
      <Peserta x={215} y={1170} scale={0.68} mood={t >= T.instan + 0.4 ? 'sad' : 'curious'} look={1} blink={(t + 0.2) % 3.2 < 0.12} />
      {/* vending machine of instant success */}
      <g transform={`translate(600 800) scale(${0.8 + 0.2 * machineIn})`} opacity={Math.min(1, machineIn * 1.4)}>
        <rect x={-238} y={-330} width={490} height={660} rx={34} fill={fillFor(P.ink)} opacity={0.28} />
        <rect x={-250} y={-342} width={490} height={660} rx={34} fill={fillFor(P.teal)} stroke={fillFor(P.ink)} strokeWidth={12} />
        {/* marquee sign */}
        <rect x={-204} y={-298} width={398} height={104} rx={14} fill={fillFor(P.ink)} stroke={fillFor(P.cream)} strokeWidth={5} />
        <text y={-230} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={46} fill={fillFor(P.gold)}>
          SUKSES INSTAN
        </text>
        {/* lightning bolt */}
        <path d="M-170 -252 L-214 -226 L-186 -224 L-204 -196 L-158 -222 L-186 -224 Z" fill={fillFor(P.gold)} />
        {/* big press button */}
        <g transform={`translate(0 ${-60 + buttonY})`}>
          <circle r={92} fill={fillFor(P.accentDark)} stroke={fillFor(P.ink)} strokeWidth={10} />
          <circle cy={pressed ? 12 : 0} r={78} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={8} />
          <text y={14 + (pressed ? 12 : 0)} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={fillFor(P.cream)}>
            TEKAN
          </text>
        </g>
        {/* dispensing slot */}
        <rect x={-120} y={118} width={240} height={54} rx={14} fill={fillFor(P.ink)} />
        <rect x={-102} y={132} width={204} height={22} rx={8} fill={fillFor(P.darkLine)} />
        {/* tiny instant certificate popping out */}
        {popOut > 0.01 ? (
          <g transform={`translate(0 ${150 - 150 * popOut}) rotate(${-8 + 10 * Math.sin(t * 5)}) scale(${0.72 * popOut})`}>
            <rect x={-126} y={-88} width={252} height={176} rx={8} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={7} />
            <text y={-32} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={30} fill={fillFor(P.ink)}>
              SERTIFIKAT
            </text>
            <line x1={-80} y1={0} x2={80} y2={0} stroke={fillFor(P.ink)} strokeWidth={6} opacity={0.4} />
            <line x1={-58} y1={28} x2={58} y2={28} stroke={fillFor(P.ink)} strokeWidth={6} opacity={0.4} />
            <circle cx={72} cy={54} r={22} fill={fillFor(P.accent)} />
            <Check x={72} y={55} scale={0.6} color={P.cream} width={12} />
          </g>
        ) : null}
        {/* legs of machine */}
        <rect x={-188} y={300} width={46} height={44} rx={8} fill={fillFor(P.ink)} />
        <rect x={142} y={300} width={46} height={44} rx={8} fill={fillFor(P.ink)} />
        {/* big red X crossing out the whole promise */}
        {cross > 0 ? (
          <g>
            <path d="M-250 -300 L240 300" fill="none" stroke={fillFor(P.accent)} strokeWidth={42} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - cross)} />
            <path d="M240 -300 L-250 300" fill="none" stroke={fillFor(P.accent)} strokeWidth={42} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - cross)} />
          </g>
        ) : null}
      </g>
    </Stage>
  );
};
