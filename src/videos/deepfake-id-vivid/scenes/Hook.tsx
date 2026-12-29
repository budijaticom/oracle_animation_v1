import React from 'react';
import {Presenter} from '../../../characters/Presenter';
import {useT} from '../../../motion/anim';
import {Pill, Title} from '../../../props/Label';
import {Phone} from '../../../props/Phone';
import {vivid} from '../../../styles/vivid';
import {T, mouth} from '../timing';
import {Frame} from './Frame';

export const Hook: React.FC = () => {
  const t = useT();
  return (
    <Frame
      colors={vivid.sky.night}
      keys={[
        {t: 0, x: 540, y: 900, zoom: 0.95},
        {t: T.face - 0.5, x: 540, y: 870, zoom: 1.05},
        {t: T.face + 1, x: 540, y: 800, zoom: 1.25, rotate: -2},
        {t: T.lips, x: 540, y: 800, zoom: 1.25, rotate: -2},
        {t: T.lips + 0.8, x: 540, y: 920, zoom: 2, rotate: 2},
        {t: T.but, x: 540, y: 920, zoom: 2.1, rotate: 2},
      ]}
      titles={
        <>
          <Title at={0.1} y={190} size={72}>Lihat video ini…</Title>
          {t < T.lips ? (
            <>
              <Pill at={T.face} x={540} y={1280} fill={vivid.mint}>✓ Wajahnya nyata</Pill>
              <Pill at={T.voice} x={540} y={1390} fill={vivid.yellow}>✓ Suaranya mirip</Pill>
            </>
          ) : (
            <Pill at={T.lips + 0.3} x={540} y={1360} fill={vivid.pink}>✓ Bibirnya sempurna</Pill>
          )}
        </>
      }
    >
      <g transform="translate(540 860) scale(0.95)">
        <Phone screen={['#5b6bd6', '#2b2a6b']}>
          <g transform="translate(0 90) scale(1.12)">
            <Presenter open={mouth(t)} blink={(t + 0.9) % 3.1 < 0.11} />
          </g>
        </Phone>
      </g>
    </Frame>
  );
};
