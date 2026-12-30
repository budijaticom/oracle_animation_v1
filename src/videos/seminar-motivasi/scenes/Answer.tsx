import React from 'react';
import {interpolate} from 'remotion';
import {pop, useT} from '../../../motion/anim';
import {Cert, Headline, P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {fillFor} from '../../../styles/gradient';

/** Beat 4 — the answer: it can be a yes. */
export const Answer: React.FC = () => {
  const t = useT();
  const yes = pop(t, T.answer, 0.45);
  const stamp = pop(t, T.iya, 0.4);
  const bounce = t >= T.iya ? Math.sin((t - T.iya) * 12) * Math.exp(-(t - T.iya) * 5) * 0.04 : 0;
  const certScale = (0.88 + 0.16 * yes) * (1 + bounce);
  const ring = interpolate(t, [T.iya, T.iya + 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Stage
      tone="mint"
      keys={[
        {t: T.answer, x: 520, y: 880, zoom: 1.06},
        {t: T.iya, x: 470, y: 840, zoom: 1.14},
        {t: T.bukan, x: 460, y: 820, zoom: 1.12},
      ]}
    >
      <Headline at={T.answer + 0.15} y={140} size={92} color={P.ink} shadow={P.cream} rotate={-2}>
        BISA JADI IYA
      </Headline>
      {/* certificate gets a check stamp */}
      <g transform={`translate(435 800) rotate(-5)`}>
        <Cert x={0} y={0} scale={certScale} stamp={t >= T.iya} glow={stamp} />
      </g>
      {/* stamp ring burst */}
      {t >= T.iya && ring < 1 ? (
        <circle cx={435 + 108 * certScale} cy={800 + 78 * certScale} r={28 + 90 * ring} fill="none" stroke={fillFor(P.accent)} strokeWidth={10 * (1 - ring)} opacity={1 - ring} />
      ) : null}
      {/* participant perks up and waves */}
      <Peserta
        x={795}
        y={1140}
        scale={0.74}
        mood="happy"
        look={-0.6}
        blink={(t + 0.7) % 3.0 < 0.1}
        wave={t >= T.iya ? 18 + Math.sin(t * 8) * 14 : undefined}
      />
      {/* underline */}
      <path d="M235 1362 q 95 -20 190 0 q 95 20 190 0" fill="none" stroke={fillFor(P.accent)} strokeWidth={12} strokeLinecap="round" opacity={t >= T.iya ? 1 : 0} />
    </Stage>
  );
};
