/**
 * Places. Each is a full 1080×1920 SVG group with the floor at FLOOR, so a
 * Person or desk placed at y = FLOOR stands on it. The middle stays calm for
 * the subject; detail sits high and at the edges. Keep outside the camera, or
 * inside it for a push (there is 200 px of bleed).
 */
import React from 'react';
import {rnd} from '../motion/anim';

export const FLOOR = 1400;

const Room: React.FC<{wall: string; floor: string; trim: string; front?: React.ReactNode; children?: React.ReactNode}> = ({wall, floor, trim, front, children}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill={wall} />
    {children}
    <rect x={-200} y={FLOOR - 40} width={1480} height={760} fill={floor} />
    <rect x={-200} y={FLOOR - 56} width={1480} height={22} fill={trim} />
    {front}
  </g>
);

export const Bedroom: React.FC = () => (
  <Room wall="#3a3470" floor="#8d5f4a" trim="#c9906a"
    front={
      <g transform={`translate(700 ${FLOOR})`}>
        <rect x={340} y={-420} width={55} height={420} rx={20} fill="#6e4636" />
        <rect x={20} y={-90} width={30} height={90} fill="#6e4636" />
        <rect x={0} y={-130} width={380} height={56} rx={18} fill="#8a5a3c" />
        <rect x={0} y={-230} width={370} height={110} rx={40} fill="#f7f1e3" />
        <path d="M0 -235 h255 v115 h-255 Z" fill="#ff8cc6" />
        <rect x={262} y={-300} width={95} height={80} rx={34} fill="#fff" />
      </g>
    }
  >
    <rect x={90} y={330} width={330} height={400} rx={30} fill="#14123a" stroke="#b9a7ff" strokeWidth={16} />
    <circle cx={320} cy={430} r={52} fill="#ffe9a8" />
    <circle cx={342} cy={415} r={46} fill="#14123a" />
    {Array.from({length: 9}).map((_, i) => <circle key={i} cx={120 + rnd(i) * 260} cy={460 + rnd(i + 2) * 240} r={4} fill="#fff" />)}
    <rect x={690} y={560} width={300} height={24} rx={8} fill="#c9a27e" />
    {[['#ff6b6b', 130], ['#ffd166', 160], ['#4cc9f0', 110], ['#6ef3d6', 145]].map(([c, h], i) => (
      <rect key={c} x={710 + i * 55} y={560 - Number(h)} width={45} height={Number(h)} rx={8} fill={String(c)} />
    ))}
  </Room>
);

export const Classroom: React.FC = () => (
  <Room wall="#f3dfb8" floor="#b07a54" trim="#8a5a3c">
    <rect x={110} y={330} width={860} height={480} rx={20} fill="#2f6b57" stroke="#a9764d" strokeWidth={26} />
    <path d="M190 450 h300 M190 520 h420 M190 590 h240" stroke="#d8efe4" strokeWidth={14} strokeLinecap="round" />
    <circle cx={800} cy={560} r={90} fill="none" stroke="#d8efe4" strokeWidth={12} />
    <rect x={160} y={808} width={760} height={24} rx={10} fill="#a9764d" />
  </Room>
);

export const Office: React.FC = () => (
  <Room wall="#cfe0e8" floor="#6d7488" trim="#4d5468"
    front={
      <g transform={`translate(830 ${FLOOR})`}>
        <rect x={-20} y={-230} width={270} height={34} rx={12} fill="#c9905f" />
        <rect x={10} y={-200} width={28} height={180} fill="#8a5a3c" />
        <rect x={200} y={-200} width={28} height={180} fill="#8a5a3c" />
        <rect x={50} y={-390} width={170} height={120} rx={14} fill="#2b3a67" stroke="#1d2340" strokeWidth={10} />
        <rect x={122} y={-270} width={26} height={40} fill="#1d2340" />
      </g>
    }
  >
    {[90, 420, 750].map((x) => (
      <g key={x}>
        <rect x={x} y={300} width={240} height={520} rx={16} fill="#8fc3e8" stroke="#fff" strokeWidth={16} />
        {[0, 1, 2].map((i) => <rect key={i} x={x + 30 + i * 65} y={650 - rnd(x + i) * 190} width={48} height={170 + rnd(x + i) * 190} fill="#5b7fa8" />)}
        <path d={`M${x} 560 h240`} stroke="#fff" strokeWidth={10} />
      </g>
    ))}
  </Room>
);

export const Street: React.FC = () => (
  <Room wall="#f2a97e" floor="#5b5568" trim="#d9d2c3">
    <circle cx={840} cy={330} r={100} fill="#ffe1a0" />
    {Array.from({length: 6}).map((_, i) => {
      const x = -60 + i * 210;
      const h = 420 + rnd(i) * 420;
      return (
        <g key={i}>
          <rect x={x} y={FLOOR - 56 - h} width={190} height={h} fill={i % 2 ? '#7a4f74' : '#94607a'} />
          {Array.from({length: 8}).map((__, k) => (
            <rect key={k} x={x + 32 + (k % 2) * 82} y={FLOOR - h + Math.floor(k / 2) * 90} width={44} height={52} rx={6} fill={rnd(i * 9 + k) > 0.45 ? '#ffd98a' : '#5a3a5c'} />
          ))}
        </g>
      );
    })}
  </Room>
);

export const ServerRoom: React.FC<{t?: number}> = ({t = 0}) => (
  <Room wall="#141a33" floor="#252c47" trim="#3b4668">
    {[40, 300, 560, 820].map((x, c) => (
      <g key={x}>
        <rect x={x} y={360} width={220} height={984} rx={16} fill="#1f2747" stroke="#46527a" strokeWidth={8} />
        {Array.from({length: 11}).map((_, r) => (
          <g key={r}>
            <rect x={x + 20} y={390 + r * 84} width={180} height={60} rx={8} fill="#2b355c" />
            <circle cx={x + 45} cy={420 + r * 84} r={9} fill={Math.sin(t * 5 + rnd(c * 20 + r) * 20) > 0 ? '#6ef3d6' : '#3f4a75'} />
            <path d={`M${x + 75} ${420 + r * 84} h105`} stroke="#46527a" strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ))}
  </Room>
);

export const DiningRoom: React.FC = () => (
  <Room wall="#f7e3c3" floor="#b07a54" trim="#8a5a3c">
    <rect x={92} y={300} width={330} height={430} rx={28} fill="#bfe3ef" stroke="#fff" strokeWidth={16} />
    <path d="M257 300 v430 M92 515 h330" stroke="#fff" strokeWidth={14} />
    <circle cx={330} cy={400} r={48} fill="#ffe1a0" />
    <rect x={650} y={430} width={340} height={22} rx={10} fill="#a9764d" />
    {[690, 790, 890].map((x) => (
      <g key={x}>
        <rect x={x} y={350} width={58} height={80} rx={12} fill="#fff" stroke="#c9a27e" strokeWidth={8} />
        <path d={`M${x + 58} 372 q34 10 0 42`} fill="none" stroke="#c9a27e" strokeWidth={8} />
      </g>
    ))}
    <path d="M540 250 v150" stroke="#8a5a3c" strokeWidth={12} />
    <path d="M440 470 a100 76 0 0 1 200 0 Z" fill="#e2a13b" stroke="#a9764d" strokeWidth={10} />
    <circle cx={540} cy={492} r={24} fill="#ffe9a8" />
    {/* table edge in the foreground; characters sit behind it in a scene */}
    <rect x={120} y={FLOOR - 170} width={840} height={52} rx={18} fill="#8a5a3c" />
    <rect x={190} y={FLOOR - 118} width={54} height={118} fill="#6e4636" />
    <rect x={836} y={FLOOR - 118} width={54} height={118} fill="#6e4636" />
  </Room>
);
