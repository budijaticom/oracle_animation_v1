/** Parenting props. Each is drawn around (0,0), roughly 300 to 420 px wide at scale 1. */
import React from 'react';
import {fillFor, SoftHighlight, type ShadeMode} from '../styles/gradient';

const INK = '#2a1a12';
const line = {stroke: fillFor(INK), strokeWidth: 10, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const Plate: React.FC<{food?: boolean; shade?: ShadeMode}> = ({food = true, shade = 'gradient'}) => (
  <g>
    <ellipse cy={28} rx={190} ry={58} fill={fillFor('#d9e6f2', {mode: shade})} {...line} />
    <ellipse cy={14} rx={150} ry={44} fill={fillFor('#fff', {mode: shade, kind: 'radial'})} {...line} />
    {shade === 'gradient' ? <SoftHighlight cx={-70} cy={-6} rx={80} ry={20} opacity={0.4} /> : null}
    {food ? (
      <g>
        <ellipse cx={-58} cy={2} rx={62} ry={28} fill={fillFor('#f7f1e3', {mode: shade})} {...line} />
        <circle cx={48} cy={-8} r={34} fill={fillFor('#f08a6b', {mode: shade})} {...line} />
        <circle cx={96} cy={10} r={26} fill={fillFor('#7fb069', {mode: shade})} {...line} />
        <path d="M-96 -18 q24 -22 48 0 M28 -34 q20 -18 40 0" fill="none" stroke={fillFor('#7fb069', {mode: shade})} strokeWidth={12} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);

export const Spoon: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <g transform="rotate(-38)">
    <path d="M0 40 v230" stroke={fillFor(INK, {mode: shade})} strokeWidth={34} strokeLinecap="round" />
    <path d="M0 40 v230" stroke={fillFor('#cdd3ee', {mode: shade})} strokeWidth={18} strokeLinecap="round" />
    <ellipse cy={-42} rx={58} ry={86} fill={fillFor('#e8ebfa', {mode: shade})} {...line} />
    <ellipse cy={-42} rx={34} ry={58} fill={fillFor('#cdd3ee', {mode: shade})} />
  </g>
);

export const Cup: React.FC<{straw?: boolean; shade?: ShadeMode}> = ({straw = true, shade = 'gradient'}) => (
  <g>
    {straw ? <path d="M34 -120 L96 -238" stroke={fillFor('#d9593f', {mode: shade})} strokeWidth={30} strokeLinecap="round" /> : null}
    <path d="M-105 -120 h210 l-24 260 q-4 34 -42 34 h-78 q-38 0 -42 -34 Z" fill={fillFor('#bfe3ef', {mode: shade})} {...line} />
    <path d="M-96 -44 h192 l-12 128 h-168 Z" fill={fillFor('#8fc3e8', {mode: shade})} opacity={0.75} />
    <ellipse cy={-120} rx={105} ry={28} fill={fillFor('#fff', {mode: shade, kind: 'radial'})} {...line} />
    {shade === 'gradient' ? <SoftHighlight cx={-46} cy={20} rx={34} ry={110} opacity={0.35} rotate={8} /> : null}
  </g>
);

export const HighChair: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <g>
    <path d="M-120 40 L-168 360 M120 40 L168 360 M-92 210 h184" stroke={fillFor(INK, {mode: shade})} strokeWidth={38} strokeLinecap="round" />
    <path d="M-120 40 L-168 360 M120 40 L168 360 M-92 210 h184" stroke={fillFor('#a9764d', {mode: shade})} strokeWidth={20} strokeLinecap="round" />
    <rect x={-150} y={-300} width={300} height={340} rx={54} fill={fillFor('#7fb069', {mode: shade})} {...line} />
    <rect x={-112} y={-258} width={224} height={210} rx={42} fill={fillFor('#a7c98b', {mode: shade})} {...line} />
    <rect x={-190} y={-28} width={380} height={58} rx={24} fill={fillFor('#f7f1e3', {mode: shade})} {...line} />
    <rect x={-150} y={30} width={300} height={54} rx={20} fill={fillFor('#c9905f', {mode: shade})} {...line} />
  </g>
);
