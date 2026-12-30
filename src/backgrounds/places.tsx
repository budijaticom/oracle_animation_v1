/**
 * Places. Each is a full 1080×1920 SVG group with the floor at FLOOR, so a
 * Person or desk placed at y = FLOOR stands on it. The middle stays calm for
 * the subject; detail sits high and at the edges. Keep outside the camera, or
 * inside it for a push (there is 200 px of bleed).
 */
import React from 'react';
import {rnd} from '../motion/anim';
import {fillFor, type ShadeMode} from '../styles/gradient';

export const FLOOR = 1400;

const Room: React.FC<{wall: string; floor: string; trim: string; front?: React.ReactNode; children?: React.ReactNode; shade?: ShadeMode}> = ({wall, floor, trim, front, children, shade = 'gradient'}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill={fillFor(wall, {mode: shade, strength: 'strong'})} />
    {children}
    <rect x={-200} y={FLOOR - 40} width={1480} height={760} fill={fillFor(floor, {mode: shade, strength: 'strong'})} />
    <rect x={-200} y={FLOOR - 56} width={1480} height={22} fill={fillFor(trim, {mode: shade})} />
    {front}
  </g>
);

export const Bedroom: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <Room shade={shade} wall="#3a3470" floor="#8d5f4a" trim="#c9906a"
    front={
      <g transform={`translate(700 ${FLOOR})`}>
        <rect x={340} y={-420} width={55} height={420} rx={20} fill={fillFor('#6e4636', {mode: shade})} />
        <rect x={20} y={-90} width={30} height={90} fill={fillFor('#6e4636', {mode: shade})} />
        <rect x={0} y={-130} width={380} height={56} rx={18} fill={fillFor('#8a5a3c', {mode: shade})} />
        <rect x={0} y={-230} width={370} height={110} rx={40} fill={fillFor('#f7f1e3', {mode: shade})} />
        <path d="M0 -235 h255 v115 h-255 Z" fill={fillFor('#ff8cc6', {mode: shade})} />
        <rect x={262} y={-300} width={95} height={80} rx={34} fill={fillFor('#fff', {mode: shade})} />
      </g>
    }
  >
    <rect x={90} y={330} width={330} height={400} rx={30} fill={fillFor('#14123a', {mode: shade})} stroke={fillFor('#b9a7ff', {mode: shade})} strokeWidth={16} />
    <circle cx={320} cy={430} r={52} fill={fillFor('#ffe9a8', {mode: shade})} />
    <circle cx={342} cy={415} r={46} fill={fillFor('#14123a', {mode: shade})} />
    {Array.from({length: 9}).map((_, i) => <circle key={i} cx={120 + rnd(i) * 260} cy={460 + rnd(i + 2) * 240} r={4} fill={fillFor('#fff', {mode: shade})} />)}
    <rect x={690} y={560} width={300} height={24} rx={8} fill={fillFor('#c9a27e', {mode: shade})} />
    {[['#ff6b6b', 130], ['#ffd166', 160], ['#4cc9f0', 110], ['#6ef3d6', 145]].map(([c, h], i) => (
      <rect key={c} x={710 + i * 55} y={560 - Number(h)} width={45} height={Number(h)} rx={8} fill={fillFor(String(c), {mode: shade})} />
    ))}
  </Room>
);

export const Classroom: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <Room shade={shade} wall="#f3dfb8" floor="#b07a54" trim="#8a5a3c">
    <rect x={110} y={330} width={860} height={480} rx={20} fill={fillFor('#2f6b57', {mode: shade})} stroke={fillFor('#a9764d', {mode: shade})} strokeWidth={26} />
    <path d="M190 450 h300 M190 520 h420 M190 590 h240" stroke={fillFor('#d8efe4', {mode: shade})} strokeWidth={14} strokeLinecap="round" />
    <circle cx={800} cy={560} r={90} fill="none" stroke={fillFor('#d8efe4', {mode: shade})} strokeWidth={12} />
    <rect x={160} y={808} width={760} height={24} rx={10} fill={fillFor('#a9764d', {mode: shade})} />
  </Room>
);

export const Office: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <Room shade={shade} wall="#cfe0e8" floor="#6d7488" trim="#4d5468"
    front={
      <g transform={`translate(830 ${FLOOR})`}>
        <rect x={-20} y={-230} width={270} height={34} rx={12} fill={fillFor('#c9905f', {mode: shade})} />
        <rect x={10} y={-200} width={28} height={180} fill={fillFor('#8a5a3c', {mode: shade})} />
        <rect x={200} y={-200} width={28} height={180} fill={fillFor('#8a5a3c', {mode: shade})} />
        <rect x={50} y={-390} width={170} height={120} rx={14} fill={fillFor('#2b3a67', {mode: shade})} stroke={fillFor('#1d2340', {mode: shade})} strokeWidth={10} />
        <rect x={122} y={-270} width={26} height={40} fill={fillFor('#1d2340', {mode: shade})} />
      </g>
    }
  >
    {[90, 420, 750].map((x) => (
      <g key={x}>
        <rect x={x} y={300} width={240} height={520} rx={16} fill={fillFor('#8fc3e8', {mode: shade})} stroke={fillFor('#fff', {mode: shade})} strokeWidth={16} />
        {[0, 1, 2].map((i) => <rect key={i} x={x + 30 + i * 65} y={650 - rnd(x + i) * 190} width={48} height={170 + rnd(x + i) * 190} fill={fillFor('#5b7fa8', {mode: shade})} />)}
        <path d={`M${x} 560 h240`} stroke={fillFor('#fff', {mode: shade})} strokeWidth={10} />
      </g>
    ))}
  </Room>
);

export const Street: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <Room shade={shade} wall="#f2a97e" floor="#5b5568" trim="#d9d2c3">
    <circle cx={840} cy={330} r={100} fill={fillFor('#ffe1a0', {mode: shade})} />
    {Array.from({length: 6}).map((_, i) => {
      const x = -60 + i * 210;
      const h = 420 + rnd(i) * 420;
      return (
        <g key={i}>
          <rect x={x} y={FLOOR - 56 - h} width={190} height={h} fill={fillFor(i % 2 ? '#7a4f74' : '#94607a', {mode: shade})} />
          {Array.from({length: 8}).map((__, k) => (
            <rect key={k} x={x + 32 + (k % 2) * 82} y={FLOOR - h + Math.floor(k / 2) * 90} width={44} height={52} rx={6} fill={fillFor(rnd(i * 9 + k) > 0.45 ? '#ffd98a' : '#5a3a5c', {mode: shade})} />
          ))}
        </g>
      );
    })}
  </Room>
);

export const ServerRoom: React.FC<{t?: number; shade?: ShadeMode}> = ({t = 0, shade = 'gradient'}) => (
  <Room shade={shade} wall="#141a33" floor="#252c47" trim="#3b4668">
    {[40, 300, 560, 820].map((x, c) => (
      <g key={x}>
        <rect x={x} y={360} width={220} height={984} rx={16} fill={fillFor('#1f2747', {mode: shade})} stroke={fillFor('#46527a', {mode: shade})} strokeWidth={8} />
        {Array.from({length: 11}).map((_, r) => (
          <g key={r}>
            <rect x={x + 20} y={390 + r * 84} width={180} height={60} rx={8} fill={fillFor('#2b355c', {mode: shade})} />
            <circle cx={x + 45} cy={420 + r * 84} r={9} fill={fillFor(Math.sin(t * 5 + rnd(c * 20 + r) * 20) > 0 ? '#6ef3d6' : '#3f4a75', {mode: shade})} />
            <path d={`M${x + 75} ${420 + r * 84} h105`} stroke={fillFor('#46527a', {mode: shade})} strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ))}
  </Room>
);

export const DiningRoom: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <Room shade={shade} wall="#f7e3c3" floor="#b07a54" trim="#8a5a3c">
    <rect x={92} y={300} width={330} height={430} rx={28} fill={fillFor('#bfe3ef', {mode: shade})} stroke={fillFor('#fff', {mode: shade})} strokeWidth={16} />
    <path d="M257 300 v430 M92 515 h330" stroke={fillFor('#fff', {mode: shade})} strokeWidth={14} />
    <circle cx={330} cy={400} r={48} fill={fillFor('#ffe1a0', {mode: shade})} />
    <rect x={650} y={430} width={340} height={22} rx={10} fill={fillFor('#a9764d', {mode: shade})} />
    {[690, 790, 890].map((x) => (
      <g key={x}>
        <rect x={x} y={350} width={58} height={80} rx={12} fill={fillFor('#fff', {mode: shade})} stroke={fillFor('#c9a27e', {mode: shade})} strokeWidth={8} />
        <path d={`M${x + 58} 372 q34 10 0 42`} fill="none" stroke={fillFor('#c9a27e', {mode: shade})} strokeWidth={8} />
      </g>
    ))}
    <path d="M540 250 v150" stroke={fillFor('#8a5a3c', {mode: shade})} strokeWidth={12} />
    <path d="M440 470 a100 76 0 0 1 200 0 Z" fill={fillFor('#e2a13b', {mode: shade})} stroke={fillFor('#a9764d', {mode: shade})} strokeWidth={10} />
    <circle cx={540} cy={492} r={24} fill={fillFor('#ffe9a8', {mode: shade})} />
    {/* table edge in the foreground; characters sit behind it in a scene */}
    <rect x={120} y={FLOOR - 170} width={840} height={52} rx={18} fill={fillFor('#8a5a3c', {mode: shade})} />
    <rect x={190} y={FLOOR - 118} width={54} height={118} fill={fillFor('#6e4636', {mode: shade})} />
    <rect x={836} y={FLOOR - 118} width={54} height={118} fill={fillFor('#6e4636', {mode: shade})} />
  </Room>
);
