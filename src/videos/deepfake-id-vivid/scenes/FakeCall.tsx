import React from 'react';
import {Presenter} from '../../../characters/Presenter';
import {StudentKid} from '../../../characters/StudentKid';
import {pop, prog, useT} from '../../../motion/anim';
import {Pill, Title} from '../../../props/Label';
import {Money} from '../../../props/Money';
import {Phone} from '../../../props/Phone';
import {theme} from '../../../theme';
import {vivid} from '../../../styles/vivid';
import {T, mouth} from '../timing';
import {Frame} from './Frame';

const text = {textAnchor: 'middle', dominantBaseline: 'central', fontFamily: theme.fonts.sans, fontWeight: 900} as const;

/** A video call asks for money; then the real person shows up surprised. */
export const FakeCall: React.FC = () => {
  const t = useT();
  const truth = prog(t, T.notThem - 0.1, T.notThem + 0.6);
  return (
    <Frame
      colors={vivid.sky.call}
      keys={[
        {t: T.imagine, x: 540, y: 900, zoom: 1.3, rotate: 2},
        {t: T.imagine + 1.1, x: 540, y: 880},
        {t: T.askMoney, x: 540, y: 880, zoom: 1.03},
        {t: T.askMoney + 0.8, x: 540, y: 900, zoom: 1.2, rotate: -2},
        {t: T.notThem, x: 540, y: 900, zoom: 1.15},
        {t: T.notThem + 0.8, x: 540, y: 900},
        {t: T.protect, x: 540, y: 920, zoom: 1.08},
      ]}
      titles={
        t < T.notThem ? (
          <Title at={T.imagine} y={190} size={56}>Kalau ini orang terdekatmu?</Title>
        ) : (
          <Title at={T.notThem} y={270} size={78} color={vivid.yellow}>Padahal bukan dia!</Title>
        )
      }
    >
      <g transform={`translate(${540 - 240 * truth} ${820 - 180 * truth}) scale(${0.9 - 0.38 * truth})`}>
        <Phone screen={['#241c4f', '#241c4f']}>
          <text {...text} y={-460} fontSize={44} fill="#b9c4ff">Panggilan video</text>
          <text {...text} y={-390} fontSize={66} fill="#fff">“Kakak”</text>
          <g transform="translate(0 40) scale(0.95)"><Presenter open={mouth(t)} /></g>
          <g transform={`translate(0 300) scale(${pop(t, T.askMoney)})`}>
            <rect x={-270} y={-75} width={540} height={150} rx={40} fill="#fff" />
            <text {...text} y={-30} fontSize={46} fill={vivid.ink}>Tolong kirim uang,</text>
            <text {...text} y={32} fontSize={50} fill={vivid.red}>sekarang!</text>
          </g>
          <circle cx={-130} cy={480} r={55} fill="#ff5470" />
          <circle cx={130} cy={480} r={55} fill="#2fd08a" />
        </Phone>
      </g>
      <g opacity={1 - truth} transform="translate(210 1270) scale(0.6)"><StudentKid mood="surprised" look={0.9} /></g>
      {t > T.askMoney + 0.5 && t < T.notThem
        ? Array.from({length: 7}).map((_, i) => {
            const q = (t * 0.55 + i / 7) % 1;
            return <g key={i} transform={`translate(${260 + 520 * q} ${1300 - 50 * q - Math.sin(q * Math.PI) * 90}) rotate(${q * 340 + i * 50}) scale(0.8)`}><Money /></g>;
          })
        : null}
      {truth > 0 ? (
        <g opacity={truth} transform={`translate(${(1 - truth) * 500} 0)`}>
          <rect x={540} y={660} width={470} height={530} rx={50} fill="#f6e7d0" />
          <g transform="translate(775 1020) scale(0.9)"><Presenter mood="shock" /></g>
          <rect x={540} y={1110} width={470} height={80} fill="#f6e7d0" />
          <Pill at={T.notThem} x={775} y={630} size={40} fill={vivid.yellow}>Kakak yang asli</Pill>
        </g>
      ) : null}
    </Frame>
  );
};
