import React from 'react';
import {HelperRobot} from '../../../characters/HelperRobot';
import {StudentKid} from '../../../characters/StudentKid';
import {pop, useT} from '../../../motion/anim';
import {Title} from '../../../props/Label';
import {theme} from '../../../theme';
import {vivid} from '../../../styles/vivid';
import {T} from '../timing';
import {Frame} from './Frame';

/** A film set for the good uses, which turns into a warning. */
export const GoodAndBad: React.FC = () => {
  const t = useT();
  const bad = t >= T.but2;
  return (
    <Frame
      colors={bad ? vivid.sky.danger : vivid.sky.stage}
      keys={[
        {t: T.goodUse, x: 540, y: 900, zoom: 1.2, rotate: 2},
        {t: T.goodUse + 1.2, x: 540, y: 900},
        {t: T.but2, x: 540, y: 900, zoom: 1.08},
        {t: T.but2 + 0.6, x: 540, y: 900, zoom: 1.2, rotate: -3},
        {t: T.dangers, x: 540, y: 900, zoom: 1.3, rotate: -3},
      ]}
      titles={
        bad ? (
          <Title at={T.but2 + 0.4} y={1270} size={70}>Tapi ada bahayanya!</Title>
        ) : (
          <>
            <Title at={T.goodUse + 0.8} y={260} size={80}>Untuk hiburan</Title>
            <Title at={T.creative} y={365} size={66} color={vivid.mint}>{'& industri kreatif'}</Title>
          </>
        )
      }
    >
      {bad ? (
        <g transform={`translate(540 800) scale(${pop(t, T.but2 + 0.1)})`}>
          <path d="M0 -300 L330 270 L-330 270 Z" fill={vivid.yellow} stroke={vivid.yellow} strokeWidth={50} strokeLinejoin="round" />
          <rect x={-34} y={-130} width={68} height={240} rx={34} fill="#3a0d1c" />
          <circle cy={185} r={42} fill="#3a0d1c" />
        </g>
      ) : (
        <>
          {[[120, 26], [960, -26]].map(([x, a]) => (
            <path key={x} d="M-30 0 L30 0 L230 1100 L-230 1100 Z" fill="#fff6a8" opacity={0.18} transform={`translate(${x} 250) rotate(${a + Math.sin(t * 2) * 5})`} />
          ))}
          <g transform={`translate(540 640) scale(${pop(t, T.goodUse + 0.3) * 1.3})`}>
            <rect x={-170} y={-60} width={340} height={230} rx={22} fill={vivid.ink} stroke="#fff" strokeWidth={8} />
            <g transform={`translate(-170 -66) rotate(${-8 - Math.abs(Math.sin(t * 3)) * 16})`}>
              <rect y={-62} width={340} height={62} rx={10} fill="#fff" />
              {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${20 + i * 68} -62 h34 L${30 + i * 68} 0 h-34 Z`} fill={vivid.ink} />)}
            </g>
            <text y={55} textAnchor="middle" dominantBaseline="central" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={70} fill={vivid.yellow}>AKSI!</text>
          </g>
          <g transform="translate(310 1180) scale(0.78)"><StudentKid mood="happy" look={0.8} /></g>
          <g transform="translate(780 1050) scale(0.85)"><HelperRobot mood="happy" arm={-35 + Math.sin(t * 9) * 12} /></g>
        </>
      )}
    </Frame>
  );
};
