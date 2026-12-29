import React from 'react';
import {Presenter} from '../../../characters/Presenter';
import {prog, useT} from '../../../motion/anim';
import {Pill, Title} from '../../../props/Label';
import {Phone} from '../../../props/Phone';
import {vivid} from '../../../styles/vivid';
import {T, mouth} from '../timing';
import {Frame} from './Frame';

/** The viral clip shrinks aside; the real person appears and never said it. */
export const Reveal: React.FC = () => {
  const t = useT();
  const split = prog(t, T.never - 0.3, T.never + 0.4);
  return (
    <Frame
      colors={vivid.sky.alarm}
      scanlines="#ff5470"
      keys={[
        {t: T.but, x: 540, y: 900, zoom: 1.35, rotate: 3},
        {t: T.but + 0.8, x: 540, y: 900},
        {t: T.name, x: 540, y: 930, zoom: 1.1, rotate: -1},
      ]}
      titles={
        <>
          {t < T.never ? <Title at={T.but} y={260} size={96} color="#ffb3c1">Tapi ternyata…</Title> : null}
          <Title at={T.never} y={1230} size={66}>Dia TIDAK pernah</Title>
          <Title at={T.never + 0.4} y={1320} size={66} color={vivid.yellow}>mengatakannya!</Title>
        </>
      }
    >
      <g transform={`translate(${540 - 260 * split} ${820 - 180 * split}) scale(${0.95 - 0.4 * split})`}>
        <Phone screen={['#5b6bd6', '#2b2a6b']}>
          <g transform="translate(0 90) scale(1.12)">
            <Presenter open={t < T.never - 0.3 ? mouth(t) : 0} />
          </g>
        </Phone>
      </g>
      {split > 0 ? (
        <g opacity={split} transform={`translate(${(1 - split) * 500} 0)`}>
          <rect x={540} y={640} width={470} height={540} rx={50} fill="#f6e7d0" />
          <g transform="translate(775 1010) scale(0.9)">
            <Presenter mood="confused" />
          </g>
          <rect x={540} y={1100} width={470} height={80} fill="#f6e7d0" />
          <Pill at={T.never} x={775} y={610} size={40} fill={vivid.yellow}>Orang aslinya</Pill>
          <Pill at={T.never} x={280} y={250} size={40}>Video viral</Pill>
        </g>
      ) : null}
    </Frame>
  );
};
