import React from 'react';
import {pop, useT} from '../../../motion/anim';
import {Title} from '../../../props/Label';
import {Money} from '../../../props/Money';
import {theme} from '../../../theme';
import {vivid} from '../../../styles/vivid';
import {T} from '../timing';
import {Frame} from './Frame';

const Card: React.FC<{x: number; y: number; at: number; fill: string; label: string[]; children: React.ReactNode}> = ({x, y, at, fill, label, children}) => (
  <g transform={`translate(${x} ${y}) scale(${pop(useT(), at)})`}>
    <rect x={-215} y={-235} width={430} height={470} rx={50} fill="#fff" />
    <rect x={-190} y={-210} width={380} height={300} rx={36} fill={fill} />
    <g transform="translate(0 -62)">{children}</g>
    {label.map((line, i) => (
      <text key={line} y={160 + (i - (label.length - 1) / 2) * 56} textAnchor="middle" dominantBaseline="central" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={46} fill={vivid.ink}>{line}</text>
    ))}
  </g>
);

/** The camera visits each danger as it is named, then pulls back to show all four. */
export const Dangers: React.FC = () => {
  const t = useT();
  return (
    <Frame
      colors={vivid.sky.danger}
      keys={[
        {t: T.dangers, x: 540, y: 900, zoom: 1.2},
        {t: T.news - 0.3, x: 540, y: 900},
        {t: T.news + 0.2, x: 380, y: 680, zoom: 1.35, rotate: -2},
        {t: T.fraud + 0.2, x: 700, y: 680, zoom: 1.35, rotate: 2},
        {t: T.slander + 0.2, x: 380, y: 1120, zoom: 1.35, rotate: -2},
        {t: T.opinion, x: 540, y: 900},
        {t: T.opinion + 0.6, x: 700, y: 1120, zoom: 1.35, rotate: 2},
        {t: T.imagine, x: 540, y: 900},
      ]}
      titles={
        t < T.news - 0.2 ? (
          <>
            <Title at={T.dangers} y={750} size={150}>DEEPFAKE</Title>
            <Title at={T.dangers + 0.2} y={900} size={62} color={vivid.yellow}>bisa dipakai untuk…</Title>
          </>
        ) : null
      }
    >
      <Card x={310} y={640} at={T.news} fill={vivid.blue} label={['Berita', 'palsu']}>
        <rect x={-110} y={-100} width={220} height={200} rx={14} fill="#fff" />
        <text y={-55} textAnchor="middle" dominantBaseline="central" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={46} fill={vivid.red}>HOAKS</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-85} y={-12 + i * 28} width={i % 2 ? 130 : 170} height={14} rx={7} fill="#b9bfd8" />)}
      </Card>
      <Card x={770} y={640} at={T.fraud} fill={vivid.green} label={['Penipuan']}>
        <g transform={`translate(0 ${45 + Math.sin(t * 4) * 12}) rotate(-5) scale(1.4)`}><Money /></g>
        <path d="M20 -150 V-40 L-5 -15 L-30 -40" fill="none" stroke={vivid.ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </Card>
      <Card x={310} y={1160} at={T.slander} fill={vivid.orange} label={['Pencemaran', 'nama baik']}>
        <path d="M-40 55 L-70 115 L20 55 Z" fill="#fff" />
        <rect x={-115} y={-90} width={230} height={150} rx={40} fill="#fff" />
        <text y={-12} textAnchor="middle" dominantBaseline="central" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={68} fill={vivid.red}>#@%!</text>
      </Card>
      <Card x={770} y={1160} at={T.opinion} fill={vivid.violet} label={['Manipulasi', 'opini publik']}>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = -130 + i * 65;
          const bob = Math.sin(t * 5 + i * 0.2) * 6;
          return (
            <g key={i}>
              <line x1={x} y1={-140} x2={x} y2={15 + bob} stroke="#fff" strokeWidth={3} />
              <circle cx={x} cy={35 + bob} r={26} fill="#fff" />
              <rect x={x - 28} y={65 + bob} width={56} height={55} rx={24} fill="#e9defd" />
            </g>
          );
        })}
        <line x1={-150} y1={-140} x2={150} y2={-140} stroke={vivid.yellow} strokeWidth={18} strokeLinecap="round" />
      </Card>
    </Frame>
  );
};
