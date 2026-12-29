/** Tech objects. Each is drawn around (0,0), roughly 400 px wide at scale 1. */
import React from 'react';
import {theme} from '../theme';

const INK = '#2a1a12';
const line = {stroke: INK, strokeWidth: 10, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const font = theme.fonts.sans;

export const Laptop: React.FC<{screen?: string; children?: React.ReactNode}> = ({screen = '#2b3a67', children}) => (
  <g>
    <rect x={-200} y={-150} width={400} height={260} rx={24} fill="#cdd3ee" {...line} />
    <rect x={-176} y={-126} width={352} height={212} rx={10} fill={screen} />
    {children}
    <path d="M-250 110 h500 l-28 40 h-444 Z" fill="#e8ebfa" {...line} />
  </g>
);

/** Chat messages; `show` is how many are visible, so reveal them on spoken words. */
export const ChatWindow: React.FC<{messages: {text: string; mine?: boolean}[]; show?: number}> = ({messages, show = messages.length}) => (
  <g>
    <rect x={-220} y={-260} width={440} height={520} rx={36} fill="#fff" {...line} />
    <rect x={-220} y={-260} width={440} height={76} rx={36} fill="#3b7d84" {...line} />
    {messages.slice(0, show).map((m, i) => {
      const w = Math.min(380, m.text.length * 19 + 50);
      const x = m.mine ? 195 - w : -195;
      return (
        <g key={i} transform={`translate(${x} ${-155 + i * 100})`}>
          <rect width={w} height={76} rx={28} fill={m.mine ? '#bfe8d4' : '#eceaf4'} />
          <text x={w / 2} y={49} textAnchor="middle" fontFamily={font} fontWeight={700} fontSize={30} fill={INK}>{m.text}</text>
        </g>
      );
    })}
  </g>
);

export const DocumentSheet: React.FC<{stamp?: string}> = ({stamp}) => (
  <g>
    <path d="M-170 -230 h250 l90 90 v370 h-340 Z" fill="#fff" {...line} />
    <path d="M80 -230 v90 h90" fill="#e6e2f0" {...line} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-120 ${-100 + i * 52} h${i % 3 === 2 ? 150 : 240}`} stroke="#b9bfd8" strokeWidth={18} strokeLinecap="round" />)}
    {stamp ? (
      <g transform="rotate(-14)">
        <rect x={-140} y={20} width={280} height={100} rx={16} fill="#ffffffdd" stroke="#d6284b" strokeWidth={10} />
        <text y={92} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={60} fill="#d6284b">{stamp}</text>
      </g>
    ) : null}
  </g>
);

export const Database: React.FC = () => (
  <g>
    {[90, 0, -90].map((y) => (
      <g key={y} transform={`translate(0 ${y})`}>
        <path d="M-160 -50 v90 c0 70 320 70 320 0 v-90 Z" fill="#4a7dff" {...line} />
        <ellipse cy={-50} rx={160} ry={50} fill="#8fb0ff" {...line} />
        <circle cx={-105} cy={32} r={12} fill="#fff" />
      </g>
    ))}
  </g>
);

export const Magnifier: React.FC = () => (
  <g>
    <path d="M112 112 L195 195" stroke={INK} strokeWidth={66} strokeLinecap="round" />
    <path d="M112 112 L195 195" stroke="#e2a13b" strokeWidth={44} strokeLinecap="round" />
    <circle r={120} fill="#bfe9ff" fillOpacity={0.45} stroke={INK} strokeWidth={46} />
    <circle r={120} fill="none" stroke="#e2a13b" strokeWidth={26} />
    <path d="M-72 -30 q14 -44 56 -56" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
  </g>
);

export const Lock: React.FC<{open?: boolean}> = ({open}) => (
  <g>
    <path d={open ? 'M-85 -30 v-80 c0 -110 170 -110 170 0' : 'M-85 -30 v-60 c0 -130 170 -130 170 0 v60'} fill="none" stroke={INK} strokeWidth={58} strokeLinecap="round" />
    <path d={open ? 'M-85 -30 v-80 c0 -110 170 -110 170 0' : 'M-85 -30 v-60 c0 -130 170 -130 170 0 v60'} fill="none" stroke="#cdd3ee" strokeWidth={38} strokeLinecap="round" />
    <rect x={-150} y={-40} width={300} height={240} rx={44} fill={open ? '#f08a6b' : '#2fbf86'} {...line} />
    <circle cy={60} r={32} fill={INK} />
    <path d="M0 70 v62" stroke={INK} strokeWidth={26} strokeLinecap="round" />
  </g>
);

/** Bars grow with `grow` from 0 to 1, one after another. */
export const BarChart: React.FC<{values: number[]; grow?: number}> = ({values, grow = 1}) => {
  const max = Math.max(...values, 1);
  const w = 360 / values.length;
  return (
    <g>
      <rect x={-220} y={-210} width={440} height={420} rx={36} fill="#fff" {...line} />
      {values.map((v, i) => {
        const h = (v / max) * 320 * Math.max(0, Math.min(1, grow * values.length - i));
        return <rect key={i} x={-180 + i * w + w * 0.15} y={160 - h} width={w * 0.7} height={h} rx={10} fill={i === values.length - 1 ? '#2fbf86' : '#4a7dff'} />;
      })}
      <path d="M-185 162 h370" {...line} />
    </g>
  );
};
