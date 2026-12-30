import React from 'react';
import {pop, prog, useT} from '../../../motion/anim';
import {P, Peserta, Stage} from '../kit';
import {T} from '../timing';
import {fillFor} from '../../../styles/gradient';

/** Beat 6 — the window opens: a new perspective. */
export const Perspective: React.FC = () => {
  const t = useT();
  const open = prog(t, T.perspektif - 0.25, T.perspektif + 0.85);
  const sun = pop(t, T.perspektif + 0.1, 0.7);
  const path = prog(t, T.perspektif + 0.3, T.perspektif + 1.4);
  const leftW = 330 * (1 - open);
  const rightW = 330 * (1 - open);
  return (
    <Stage
      tone="mint"
      keys={[
        {t: T.tempat, x: 540, y: 900, zoom: 1.0},
        {t: T.perspektif, x: 540, y: 790, zoom: 1.12},
        {t: T.mendengar, x: 540, y: 760, zoom: 1.18},
      ]}
    >
      {/* wall frame of the window */}
      <g>
        <rect x={190} y={300} width={700} height={760} rx={16} fill={fillFor(P.ink)} opacity={0.22} transform="translate(10 12)" />
        <rect x={190} y={300} width={700} height={760} rx={16} fill={fillFor(P.cream)} stroke={fillFor(P.ink)} strokeWidth={14} />
        {/* view inside the window */}
        <clipPath id="persp-window">
          <rect x={222} y={332} width={636} height={696} rx={6} />
        </clipPath>
        <g clipPath="url(#persp-window)">
          {/* dark blank wall when shut */}
          <rect x={222} y={332} width={636} height={696} fill={fillFor(P.ink)} />
          {/* sky and wide horizon revealed */}
          <g opacity={Math.min(1, open * 1.6)}>
            <rect x={222} y={332} width={636} height={696} fill={fillFor('#f7ecd2')} />
            <circle cx={710} cy={470 + 120 * (1 - sun)} r={96} fill={fillFor(P.gold)} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (Math.PI * 2 * i) / 8;
              return (
                <line
                  key={i}
                  x1={710 + Math.cos(a) * 118}
                  y1={470 + 120 * (1 - sun) + Math.sin(a) * 118}
                  x2={710 + Math.cos(a) * 152}
                  y2={470 + 120 * (1 - sun) + Math.sin(a) * 152}
                  stroke={fillFor(P.gold)}
                  strokeWidth={10}
                  strokeLinecap="round"
                />
              );
            })}
            {/* layered hills */}
            <path d="M222 720 Q 360 560 500 680 Q 600 590 700 670 Q 790 600 858 680 L858 1028 L222 1028 Z" fill={fillFor(P.teal)} />
            <path d="M222 800 Q 380 690 540 770 Q 700 690 858 790 L858 1028 L222 1028 Z" fill={fillFor('#2e646a')} />
            <path d="M222 900 Q 420 830 620 880 Q 760 850 858 890 L858 1028 L222 1028 Z" fill={fillFor(P.ink)} opacity={0.88} />
            {/* winding open road drawing toward the horizon */}
            <path
              d="M560 1028 Q 500 930 610 860 Q 700 800 610 740 Q 560 706 600 670"
              fill="none"
              stroke={fillFor(P.cream)}
              strokeWidth={44}
              strokeLinecap="round"
              strokeDasharray={760}
              strokeDashoffset={760 * (1 - path)}
            />
            <path
              d="M560 1028 Q 500 930 610 860 Q 700 800 610 740 Q 560 706 600 670"
              fill="none"
              stroke={fillFor(P.gold)}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray="22 30"
              opacity={path}
            />
          </g>
          {/* two shutters, hinged at the outer sides, shrink to open */}
          <g>
            <g transform={`translate(222 332) scale(${Math.max(0.001, leftW / 318)} 1)`}>
              <rect x={0} y={0} width={318} height={696} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={10} />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={24} y={40 + i * 128} width={270} height={92} rx={8} fill={fillFor(P.accentDark)} stroke={fillFor(P.ink)} strokeWidth={7} />
              ))}
            </g>
            <g transform={`translate(858 332) scale(${-Math.max(0.001, rightW / 318)} 1)`}>
              <rect x={0} y={0} width={318} height={696} fill={fillFor(P.accent)} stroke={fillFor(P.ink)} strokeWidth={10} />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={24} y={40 + i * 128} width={270} height={92} rx={8} fill={fillFor(P.accentDark)} stroke={fillFor(P.ink)} strokeWidth={7} />
              ))}
            </g>
          </g>
        </g>
        {/* window sill */}
        <rect x={150} y={1046} width={780} height={38} rx={10} fill={fillFor(P.ink)} />
        <rect x={170} y={1084} width={740} height={18} rx={8} fill={fillFor(P.accentDark)} />
      </g>
      {/* perspective rays fanning out of the opened window */}
      {open > 0.4
        ? [0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1={540 + (i - 1.5) * 180}
              y1={340}
              x2={540 + (i - 1.5) * 300}
              y2={240 - 20 * (i % 2)}
              stroke={fillFor(P.gold)}
              strokeWidth={12}
              strokeLinecap="round"
              opacity={0.7 * open}
            />
          ))
        : null}
      {/* participant looking up at the wider horizon */}
      <Peserta
        x={250}
        y={1285}
        scale={0.62}
        mood={open > 0.5 ? 'happy' : 'curious'}
        look={1}
        blink={(t + 0.9) % 3.4 < 0.12}
        wave={open > 0.7 ? 10 + Math.sin(t * 5) * 8 : undefined}
      />
    </Stage>
  );
};
