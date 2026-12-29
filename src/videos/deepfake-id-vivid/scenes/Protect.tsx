import React from 'react';
import {HelperRobot} from '../../../characters/HelperRobot';
import {pop, prog, slide, useT} from '../../../motion/anim';
import {Title} from '../../../props/Label';
import {Shield} from '../../../props/Shield';
import {theme} from '../../../theme';
import {vivid} from '../../../styles/vivid';
import {T} from '../timing';
import {Frame} from './Frame';

const STEPS = [
  {at: T.step1, title: 'Jangan langsung percaya', sub: 'video viral', fill: '#ff70b8'},
  {at: T.step2, title: 'Periksa sumbernya', sub: 'siapa yang mengunggah?', fill: '#ffa94d'},
  {at: T.step3, title: 'Cari pembanding', sub: 'cek media tepercaya', fill: vivid.blue},
  {at: T.step4, title: 'Verifikasi dulu', sub: 'baru bagikan', fill: vivid.green},
];

/** A checklist that builds one step per spoken instruction. */
export const Protect: React.FC = () => {
  const t = useT();
  const up = prog(t, T.step1 - 0.5, T.step1);
  return (
    <Frame
      colors={vivid.sky.safe}
      keys={[
        {t: T.protect, x: 540, y: 900, zoom: 1.25},
        {t: T.protect + 1.2, x: 540, y: 900},
        {t: T.step1 + 0.6, x: 540, y: 900, zoom: 1.08, rotate: -1},
        {t: T.step3, x: 540, y: 940, zoom: 1.08, rotate: 1},
        {t: T.era, x: 540, y: 920, zoom: 1.05},
      ]}
      titles={t < T.step1 - 0.3 ? <Title at={T.protect + 0.4} y={1270} size={70}>Cara melindungi diri?</Title> : null}
    >
      <g transform={`translate(540 ${800 - 530 * up}) scale(${pop(t, T.protect + 0.2) * (1.25 - 0.7 * up)})`}><Shield /></g>
      {STEPS.map((s, i) => {
        const p = slide(t, s.at);
        const y = 405 + i * 200;
        return p > 0 ? (
          <g key={s.title} transform={`translate(${(1 - p) * 900} 0)`} fontFamily={theme.fonts.sans}>
            <rect x={80} y={y} width={920} height={180} rx={44} fill="#fff" />
            <circle cx={180} cy={y + 90} r={62} fill={s.fill} />
            <text x={180} y={y + 92} textAnchor="middle" dominantBaseline="central" fontWeight={900} fontSize={68} fill="#fff">{i + 1}</text>
            <text x={275} y={y + 82} fontWeight={900} fontSize={48} fill={vivid.ink}>{s.title}</text>
            <text x={275} y={y + 140} fontWeight={700} fontSize={36} fill="#5b6189">{s.sub}</text>
          </g>
        ) : null;
      })}
      <g transform={`translate(850 1280) scale(${pop(t, T.step1 + 0.4) * 0.5})`}><HelperRobot mood="happy" /></g>
      {t > T.step2 ? (
        <g transform={`translate(${720 + Math.sin(t * 2.4) * 30} ${1280 + Math.cos(t * 2.4) * 20})`}>
          <line x1={45} y1={45} x2={125} y2={125} stroke={vivid.yellow} strokeWidth={34} strokeLinecap="round" />
          <circle r={72} fill="#bfe9ff" fillOpacity={0.35} stroke={vivid.yellow} strokeWidth={20} />
        </g>
      ) : null}
    </Frame>
  );
};
