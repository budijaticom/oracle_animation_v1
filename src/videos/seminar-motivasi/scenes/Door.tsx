import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {Cert, Door, P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {fillFor} from '../../../styles/gradient';

/** Beat 10 — motivation opens the door. */
export const DoorScene: React.FC = () => {
  const t = useT();
  const open = prog(t, T.pintu - 0.25, T.pintu + 0.8);
  const glow = pop(t, T.pintu - 0.1, 0.5);
  const pulse = 0.75 + 0.25 * Math.sin(t * 4);
  return (
    <Stage
      tone="dark"
      keys={[
        {t: T.motivasi, x: 500, y: 900, zoom: 1.04},
        {t: T.pintu, x: 560, y: 880, zoom: 1.12},
        {t: T.menentukan, x: 580, y: 840, zoom: 1.18},
      ]}
    >
      {/* radiating light beams behind the door when it opens */}
      {open > 0.05
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const a = -Math.PI / 2 + (i - 2.5) * 0.34;
            const r1 = 330;
            const r2 = 560 + 40 * Math.sin(t * 3 + i);
            return (
              <line
                key={i}
                x1={560 + Math.cos(a) * r1}
                y1={1010 + Math.sin(a) * r1 * 0.7}
                x2={560 + Math.cos(a) * r2}
                y2={1010 + Math.sin(a) * r2 * 0.7}
                stroke={fillFor(P.gold)}
                strokeWidth={14}
                strokeLinecap="round"
                opacity={0.3 * open}
              />
            );
          })
        : null}
      <Door x={560} y={1330} scale={1.02} open={open} glow={1} />
      {/* participant holding the certificate; door stamp glows with the invitation */}
      <Peserta
        x={218}
        y={1010}
        scale={0.64}
        legs
        mood={open > 0.4 ? 'happy' : 'curious'}
        look={1}
        blink={(t + 0.5) % 3.2 < 0.12}
        wave={open > 0.65 ? 8 + Math.sin(t * 5) * 6 : undefined}
      />
      <Cert x={335} y={1110} scale={0.44} rot={8} glow={glow * pulse} />
      {/* small light motes drifting out */}
      {open > 0.3
        ? [0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx={560 + Math.sin(t * 1.4 + i * 2) * 160}
              cy={1160 - ((t * 90 + i * 60) % 420)}
              r={10}
              fill={fillFor(P.gold)}
              opacity={0.55 * open}
            />
          ))
        : null}
    </Stage>
  );
};
