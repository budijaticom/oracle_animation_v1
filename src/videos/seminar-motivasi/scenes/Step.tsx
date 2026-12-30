import React from 'react';
import {interpolate} from 'remotion';
import {prog, useT} from '../../../motion/anim';
import {Cert, Door, P, Peserta, Stage, Tag} from '../kit';
import {T} from '../timing';
import {fillFor} from '../../../styles/gradient';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Beat 11 — the door is open; the action is stepping through it. */
export const Step: React.FC = () => {
  const t = useT();
  const p1 = prog(t, T.melangkah, T.melangkah + 0.55);
  const p2 = prog(t, T.tindakan - 0.25, T.tindakan + 0.55);
  const x = t < T.melangkah ? 278 : t < T.tindakan - 0.25 ? 278 + (535 - 278) * p1 : 535 + (815 - 535) * p2;
  const stepping = (t >= T.melangkah && t < T.melangkah + 0.55) || (t >= T.tindakan - 0.25 && t < T.tindakan + 0.55);
  const stride = stepping ? ((t < T.tindakan - 0.25 ? p1 : p2) % 1) * 2 : 0;
  const arrived = t >= T.tindakan + 0.55;
  const label = prog(t, T.melangkah - 0.1, T.melangkah + 0.35);
  const walkBob = stepping ? -Math.abs(Math.sin(stride * Math.PI)) * 12 : 0;
  return (
    <Stage
      tone="dark"
      keys={[
        {t: T.menentukan, x: 500, y: 950, zoom: 1.04},
        {t: T.melangkah, x: 520, y: 950, zoom: 1.06},
        {t: T.tindakan, x: 610, y: 940, zoom: 1.08},
        {t: T.jadi, x: 640, y: 930, zoom: 1.1},
      ]}
    >
      {/* floor line */}
      <line x1={-200} y1={1392} x2={1280} y2={1392} stroke={fillFor(P.cream)} strokeWidth={4} opacity={0.14} />
      {/* the same open door from the previous beat */}
      <Door x={720} y={1380} scale={0.92} open={1} glow={1} />
      {/* two outcomes: staying out vs stepping through */}
      <Tag x={278} y={205} text="DIAM" fill={P.darkLine} color={P.cream} stroke={P.cream} size={36} rot={-3} scale={1 - 0.25 * label} />
      {label > 0.01 ? (
        <Tag x={760} y={205} text="MELANGKAH" fill={P.accent} color={P.cream} size={40} rot={2} scale={0.65 + 0.35 * label} />
      ) : null}
      {/* participant crossing the threshold */}
      <Peserta
        x={x}
        y={1000 + walkBob}
        scale={0.64}
        legs
        stride={stride}
        mood={arrived ? 'happy' : stepping ? 'neutral' : 'curious'}
        look={1}
        blink={(t + 0.9) % 3.2 < 0.12}
        wave={arrived ? 14 + Math.sin(t * 6) * 10 : undefined}
      />
      {t < T.melangkah ? <Cert x={352} y={1078} scale={0.4} rot={7} /> : null}
      {/* footprints left behind as the step happens */}
      {prog(t, T.melangkah, T.melangkah + 1.3) > 0.05
        ? [0, 1, 2, 3].map((i) => {
            const p = interpolate(t, [T.melangkah + i * 0.22, T.melangkah + 0.3 + i * 0.22], [0, 1], clamp);
            return (
              <ellipse
                key={i}
                cx={330 + i * 78}
                cy={1412}
                rx={22}
                ry={9}
                fill={fillFor(P.gold)}
                opacity={0.65 * p}
              />
            );
          })
        : null}
      {/* a small burst when they arrive on the other side */}
      {arrived
        ? [0, 1, 2, 3, 4].map((i) => {
            const a = (Math.PI * 2 * i) / 5 - 0.4;
            return (
              <line
                key={i}
                x1={x + 40 + Math.cos(a) * 120}
                y1={790 + Math.sin(a) * 120}
                x2={x + 40 + Math.cos(a) * 160}
                y2={790 + Math.sin(a) * 160}
                stroke={fillFor(P.gold)}
                strokeWidth={10}
                strokeLinecap="round"
                opacity={0.85}
              />
            );
          })
        : null}
    </Stage>
  );
};
