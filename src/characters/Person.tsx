import React from 'react';
import {darken, fillFor, type ShadeMode} from '../styles/gradient';

export type Role = 'student' | 'teacher' | 'mother' | 'father' | 'scammer';
export type Pose = 'stand' | 'walk' | 'sit' | 'point' | 'wave';
export type PersonMood = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sad' | 'sly';

const INK = '#2a1a12';

const LOOKS: Record<Role, {skin: string; hair: string; top: string; legs: string; style: 'bun' | 'short' | 'long' | 'hood'; glasses?: boolean; moustache?: boolean}> = {
  student: {skin: '#f2bd91', hair: '#3d2a33', top: '#d9593f', legs: '#3b5b8c', style: 'bun'},
  teacher: {skin: '#dca074', hair: '#4a3428', top: '#3b7d84', legs: '#4a4458', style: 'short', glasses: true},
  mother: {skin: '#e8ad80', hair: '#2b1f2e', top: '#8b6bb8', legs: '#5b4a6e', style: 'long'},
  father: {skin: '#c98a60', hair: '#4d4a52', top: '#6b8f4e', legs: '#4b4038', style: 'short', moustache: true},
  scammer: {skin: '#d9a57c', hair: '#33354a', top: '#454862', legs: '#2f3146', style: 'hood'},
};

type Point = [number, number];

/** A limb: thick ink stroke, then a thinner colour stroke, so joints stay outlined. */
const Limb: React.FC<{points: Point[]; colour: string; width: number; shade?: ShadeMode}> = ({points, colour, width, shade = 'gradient'}) => {
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const common = {d, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <>
      <path {...common} stroke={fillFor(INK, {mode: shade})} strokeWidth={width + 18} />
      <path {...common} stroke={fillFor(colour, {mode: shade})} strokeWidth={width} />
    </>
  );
};

type Props = {
  role?: Role;
  pose?: Pose;
  mood?: PersonMood;
  /** Seconds. Drives the walk cycle, the wave and blinking. */
  t?: number;
  /** -1 faces left, 1 faces right. */
  facing?: 1 | -1;
  /** Mouth opening 0..1. Drive it from the narration for lip movement. */
  open?: number;
  /** Gradient shading by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

/** Full-body person, origin between the feet, about 760 px tall standing. */
export const Person: React.FC<Props> = ({role = 'student', pose = 'stand', mood = 'neutral', t = 0, facing = 1, open = 0, shade = 'gradient'}) => {
  const look = LOOKS[role];
  const ink = {stroke: fillFor(INK, {mode: shade}), strokeWidth: 10, strokeLinejoin: 'round' as const};
  const swing = pose === 'walk' ? Math.sin(t * 7) : 0;
  const bob = pose === 'walk' ? -Math.abs(Math.cos(t * 7)) * 14 : Math.sin(t * 2.2) * 4;
  // Sitting lowers the hips; the seat is at y = -150.
  const drop = pose === 'sit' ? 110 : 0;
  const hip = -270 + drop + bob;
  const shoulder = hip - 190;
  const legs: Point[][] =
    pose === 'sit'
      ? [-1, 1].map((s) => [[s * 45, hip], [s * 45 + 140, hip + 10], [s * 45 + 140, -20]] as Point[])
      : [-1, 1].map((s) => {
          const step = swing * s;
          return [[s * 45, hip], [s * 50 + step * 55, hip + 130], [s * 55 + step * 110, -20 - Math.max(0, step) * 40]] as Point[];
        });
  const arm = (s: 1 | -1): Point[] => {
    const start: Point = [s * 90, shoulder + 40];
    if (pose === 'point' && s === 1) return [start, [210, shoulder + 30], [330, shoulder - 10]];
    if (pose === 'wave' && s === 1) return [start, [200, shoulder], [215 + Math.sin(t * 9) * 45, shoulder - 130]];
    if (pose === 'sit') return [start, [s * 135, shoulder + 140], [s * 80, hip - 10]];
    const lift = Math.max(0, swing * s);
    return [start, [s * (145 + lift * 25), shoulder + 130], [s * (140 + lift * 55), shoulder + 230 - lift * 55]];
  };
  const backArm = (
    <>
      <Limb shade={shade} points={arm(-1)} colour={darken(look.top, 'soft')} width={46} />
      <circle cx={arm(-1)[2][0]} cy={arm(-1)[2][1]} r={30} fill={fillFor(look.skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
    </>
  );
  const blink = (t + 1.7) % 3.4 < 0.12;
  const headY = shoulder - 130;
  const sly = mood === 'sly';
  const brow = {neutral: [0, 0], happy: [-8, -8], curious: [0, -20], surprised: [-24, -24], sad: [-16, 6], sly: [14, -12]}[mood];

  return (
    <g transform={`scale(${facing} 1)`}>
      <ellipse cy={0} rx={150} ry={22} fill={fillFor('#00000030', {mode: shade})} />
      {pose === 'sit' ? (
        <g>
          <Limb shade={shade} points={[[-80, -130], [-105, -10]]} colour="#a9764d" width={24} />
          <Limb shade={shade} points={[[75, -130], [100, -10]]} colour="#a9764d" width={24} />
          <rect x={-135} y={-152} width={270} height={40} rx={18} fill={fillFor('#c9905f', {mode: shade})} {...ink} />
        </g>
      ) : null}
      {legs.map((points, i) => (
        <g key={i}>
          {/* leg ends short of the ankle so the round cap stays inside the shoe */}
          <Limb shade={shade} points={[points[0], points[1], [points[2][0], points[2][1] - 16]]} colour={i ? look.legs : darken(look.legs, 'soft')} width={52} />
          <ellipse cx={points[2][0] + 22} cy={points[2][1] - 6} rx={54} ry={28} fill={fillFor('#f7f1e3', {mode: shade})} {...ink} />
        </g>
      ))}
      {pose === 'sit' ? null : backArm}
      {look.style === 'long' ? <rect x={-150} y={headY - 120} width={300} height={300} rx={130} fill={fillFor(look.hair, {mode: shade, strength: 'soft'})} {...ink} /> : null}
      {look.style === 'hood' ? <path d={`M-105 ${headY + 135} C-185 ${headY + 60} -180 ${headY - 180} 0 ${headY - 182} C180 ${headY - 180} 185 ${headY + 60} 105 ${headY + 135} Z`} fill={fillFor(look.top, {mode: shade})} {...ink} /> : null}
      <path d={`M-105 ${hip + 25} Q-125 ${shoulder} -45 ${shoulder - 12} L45 ${shoulder - 12} Q125 ${shoulder} 105 ${hip + 25} Z`} fill={fillFor(look.top, {mode: shade})} {...ink} />
      {role === 'teacher' ? <path d={`M-18 ${shoulder} L18 ${shoulder} L10 ${shoulder + 90} L0 ${shoulder + 112} L-10 ${shoulder + 90} Z`} fill={fillFor('#e2a13b', {mode: shade})} {...ink} strokeWidth={7} /> : null}
      {look.style === 'bun' ? <circle cx={105} cy={headY - 100} r={55} fill={fillFor(look.hair, {mode: shade, strength: 'soft'})} {...ink} /> : null}
      <circle cy={headY} r={125} fill={fillFor(look.skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
      {look.style === 'hood' ? (
        <>
          <ellipse cy={headY - 45} rx={105} ry={50} fill={fillFor('#00000045', {mode: shade})} />
          <path d={`M-105 ${headY + 135} C-185 ${headY + 60} -180 ${headY - 180} 0 ${headY - 182} C180 ${headY - 180} 185 ${headY + 60} 105 ${headY + 135} L68 ${headY + 115} C158 ${headY + 40} 135 ${headY - 112} 0 ${headY - 112} C-135 ${headY - 112} -158 ${headY + 40} -68 ${headY + 115} Z`} fill={fillFor(look.top, {mode: shade})} {...ink} />
        </>
      ) : (
        <path
          d={`M-128 ${headY - 5} C-150 ${headY - 180} 150 ${headY - 180} 128 ${headY - 5} C105 ${headY - 70} 60 ${headY - 85} 40 ${headY - 88} C0 ${headY - 55} -80 ${headY - 55} -115 ${headY - 62} Z`}
          fill={fillFor(look.hair, {mode: shade, strength: 'soft'})}
          {...ink}
        />
      )}
      {[-46, 46].map((x, i) => (
        <g key={x}>
          {blink ? (
            <path d={`M${x - 20} ${headY} q20 14 40 0`} fill="none" stroke={fillFor(INK, {mode: shade})} strokeWidth={8} strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={x} cy={headY} rx={20} ry={sly ? 13 : 25} fill={fillFor('#fff', {mode: shade})} stroke={fillFor(INK, {mode: shade})} strokeWidth={5} />
              <circle cx={x + 6} cy={headY + 2} r={sly ? 9 : 13} fill={fillFor(INK, {mode: shade})} />
            </>
          )}
          <path d={`M${x - 22} ${headY - 42 + brow[i === 0 ? 1 : 0]} L${x + 22} ${headY - 42 + brow[i === 0 ? 0 : 1]}`} stroke={fillFor(INK, {mode: shade})} strokeWidth={9} strokeLinecap="round" />
          {look.glasses ? <circle cx={x} cy={headY} r={36} fill="none" stroke={fillFor(INK, {mode: shade})} strokeWidth={6} /> : null}
        </g>
      ))}
      {look.glasses ? <path d={`M-10 ${headY} h20`} stroke={fillFor(INK, {mode: shade})} strokeWidth={6} /> : null}
      {open > 0.05 ? (
        <ellipse cy={headY + 66} rx={24} ry={5 + open * 24} fill={fillFor('#8c2f45', {mode: shade})} {...ink} strokeWidth={6} />
      ) : mood === 'happy' ? (
        <path d={`M-32 ${headY + 52} Q0 ${headY + 98} 32 ${headY + 52} Z`} fill={fillFor('#8c2f45', {mode: shade})} {...ink} strokeWidth={6} />
      ) : mood === 'surprised' ? (
        <ellipse cy={headY + 70} rx={18} ry={24} fill={fillFor('#8c2f45', {mode: shade})} {...ink} strokeWidth={6} />
      ) : (
        <path
          d={
            mood === 'sad' ? `M-26 ${headY + 76} Q0 ${headY + 52} 26 ${headY + 76}`
            : mood === 'sly' ? `M-30 ${headY + 62} Q10 ${headY + 82} 38 ${headY + 46}`
            : mood === 'curious' ? `M-10 ${headY + 68} q14 -10 28 0`
            : `M-24 ${headY + 60} Q0 ${headY + 76} 24 ${headY + 60}`
          }
          fill="none"
          stroke={fillFor(INK, {mode: shade})}
          strokeWidth={8}
          strokeLinecap="round"
        />
      )}
      {look.moustache ? <path d={`M-42 ${headY + 46} Q0 ${headY + 22} 42 ${headY + 46}`} fill="none" stroke={fillFor(look.hair, {mode: shade, strength: 'soft'})} strokeWidth={15} strokeLinecap="round" /> : null}
      <Limb shade={shade} points={arm(1)} colour={look.top} width={46} />
      <circle cx={arm(1)[2][0]} cy={arm(1)[2][1]} r={30} fill={fillFor(look.skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
      {/* sitting: both hands rest in front of the body */}
      {pose === 'sit' ? backArm : null}
    </g>
  );
};
