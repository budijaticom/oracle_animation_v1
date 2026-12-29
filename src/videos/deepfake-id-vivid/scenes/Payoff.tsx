import React from 'react';
import {HelperRobot} from '../../../characters/HelperRobot';
import {StudentKid} from '../../../characters/StudentKid';
import {pop, useT} from '../../../motion/anim';
import {Title} from '../../../props/Label';
import {Shield} from '../../../props/Shield';
import {vivid} from '../../../styles/vivid';
import {T} from '../timing';
import {Frame} from './Frame';

/** "Seeing is not believing", then the cast and the advice. */
export const Payoff: React.FC = () => {
  const t = useT();
  const end = t >= T.smart;
  const iris = Math.sin(t * 2.5) * 45;
  return (
    <Frame
      colors={vivid.sky.finale}
      keys={
        end
          ? [
              {t: T.smart, x: 540, y: 900, zoom: 1.3, rotate: 2},
              {t: T.smart + 1.1, x: 540, y: 900},
              {t: T.notJust, x: 540, y: 900},
              {t: T.notJust + 2.2, x: 540, y: 930, zoom: 1.1},
            ]
          : [
              {t: T.era, x: 540, y: 850, zoom: 1.4},
              {t: T.era + 1.1, x: 540, y: 850},
              {t: T.smart, x: 540, y: 880, zoom: 1.12, rotate: -2},
            ]
      }
      titles={
        end ? (
          <>
            <Title at={T.smart} y={230} size={90}>Jadi pengguna</Title>
            <Title at={T.smart + 0.7} y={345} size={100} color={vivid.mint}>yang CERDAS</Title>
            <Title at={T.notJust} y={465} size={58} color={vivid.yellow}>Cek dulu, baru percaya.</Title>
          </>
        ) : (
          <Title at={T.era} y={270} size={80} color={vivid.mint}>Di era AI…</Title>
        )
      }
    >
      {end ? (
        <>
          <g transform={`translate(540 720) scale(${pop(t, T.smart)})`}><Shield /></g>
          <g transform="translate(290 1180) scale(0.82)"><StudentKid mood="happy" look={0.5} /></g>
          <g transform="translate(790 1060) scale(0.9)"><HelperRobot mood="happy" arm={-35 + Math.sin(t * 9) * 12} /></g>
        </>
      ) : (
        <>
          <g transform={`translate(540 650) scale(${pop(t, T.era) * 1.2})`}>
            <path d="M-250 0 Q0 -240 250 0 Q0 240 -250 0 Z" fill="#fff" />
            <circle cx={iris} r={100} fill={vivid.blue} />
            <circle cx={iris} r={50} fill={vivid.ink} />
            <circle cx={iris + 30} cy={-30} r={20} fill="#fff" />
          </g>
          <Title at={T.seeing} y={990} size={140}>MELIHAT</Title>
          <Title at={T.seeing + 0.6} y={1160} size={130} color={vivid.yellow}>≠ PERCAYA</Title>
        </>
      )}
    </Frame>
  );
};
