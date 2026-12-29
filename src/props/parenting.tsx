/** Parenting props. Each is drawn around (0,0), roughly 300 to 420 px wide at scale 1. */
import React from 'react';

const INK = '#2a1a12';
const line = {stroke: INK, strokeWidth: 10, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const Plate: React.FC<{food?: boolean}> = ({food = true}) => (
  <g>
    <ellipse cy={28} rx={190} ry={58} fill="#d9e6f2" {...line} />
    <ellipse cy={14} rx={150} ry={44} fill="#fff" {...line} />
    {food ? (
      <g>
        <ellipse cx={-58} cy={2} rx={62} ry={28} fill="#f7f1e3" {...line} />
        <circle cx={48} cy={-8} r={34} fill="#f08a6b" {...line} />
        <circle cx={96} cy={10} r={26} fill="#7fb069" {...line} />
        <path d="M-96 -18 q24 -22 48 0 M28 -34 q20 -18 40 0" fill="none" stroke="#7fb069" strokeWidth={12} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);

export const Spoon: React.FC = () => (
  <g transform="rotate(-38)">
    <path d="M0 40 v230" stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <path d="M0 40 v230" stroke="#cdd3ee" strokeWidth={18} strokeLinecap="round" />
    <ellipse cy={-42} rx={58} ry={86} fill="#e8ebfa" {...line} />
    <ellipse cy={-42} rx={34} ry={58} fill="#cdd3ee" />
  </g>
);

export const Cup: React.FC<{straw?: boolean}> = ({straw = true}) => (
  <g>
    {straw ? <path d="M34 -120 L96 -238" stroke="#d9593f" strokeWidth={30} strokeLinecap="round" /> : null}
    <path d="M-105 -120 h210 l-24 260 q-4 34 -42 34 h-78 q-38 0 -42 -34 Z" fill="#bfe3ef" {...line} />
    <path d="M-96 -44 h192 l-12 128 h-168 Z" fill="#8fc3e8" opacity={0.75} />
    <ellipse cy={-120} rx={105} ry={28} fill="#fff" {...line} />
  </g>
);

export const HighChair: React.FC = () => (
  <g>
    <path d="M-120 40 L-168 360 M120 40 L168 360 M-92 210 h184" stroke={INK} strokeWidth={38} strokeLinecap="round" />
    <path d="M-120 40 L-168 360 M120 40 L168 360 M-92 210 h184" stroke="#a9764d" strokeWidth={20} strokeLinecap="round" />
    <rect x={-150} y={-300} width={300} height={340} rx={54} fill="#7fb069" {...line} />
    <rect x={-112} y={-258} width={224} height={210} rx={42} fill="#a7c98b" {...line} />
    <rect x={-190} y={-28} width={380} height={58} rx={24} fill="#f7f1e3" {...line} />
    <rect x={-150} y={30} width={300} height={54} rx={20} fill="#c9905f" {...line} />
  </g>
);
