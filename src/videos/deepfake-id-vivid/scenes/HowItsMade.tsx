import React from 'react';
import {HelperRobot} from '../../../characters/HelperRobot';
import {Presenter} from '../../../characters/Presenter';
import {prog, rnd, useT} from '../../../motion/anim';
import {Pill, Title} from '../../../props/Label';
import {theme} from '../../../theme';
import {vivid} from '../../../styles/vivid';
import {T, mouth} from '../timing';
import {Frame} from './Frame';

/** A blank face is scanned into a real-looking one, then the voice is copied. */
export const HowItsMade: React.FC = () => {
  const t = useT();
  const intro = t < T.how;
  const built = prog(t, T.how + 1.2, T.soundToo - 0.6);
  const scanY = 440 + 910 * built;
  const glitch = Math.sin(t * 37) > 0.55 ? 16 : 5;
  return (
    <Frame
      colors={vivid.sky.tech}
      scanlines={vivid.cyan}
      keys={[
        {t: T.name, x: 540, y: 900, zoom: 0.75},
        {t: T.name + 0.6, x: 540, y: 900},
        {t: T.how, x: 540, y: 900, zoom: 1.15},
        {t: T.how + 1.1, x: 540, y: 900},
        {t: T.soundToo - 1, x: 540, y: 820, zoom: 1.3, rotate: 2},
        {t: T.soundToo + 0.8, x: 540, y: 900},
        {t: T.goodUse, x: 540, y: 920, zoom: 1.1},
      ]}
      titles={
        intro ? null : (
          <>
            {t < T.soundToo ? (
              <Title at={T.how} y={240} size={66}>Wajah bisa dipalsukan</Title>
            ) : (
              <Title at={T.soundToo} y={240} size={66}>Suara juga</Title>
            )}
            <Title at={T.asIf} y={340} size={56} color={vivid.yellow}>tapi terlihat asli</Title>
          </>
        )
      }
    >
      {intro ? (
        <>
          <g opacity={0.45} transform="translate(540 1180) scale(1.6)"><Presenter blank /></g>
          {[[-glitch, '#ff3d7f'], [glitch, vivid.cyan], [0, '#fff']].map(([dx, fill]) => (
            <text key={fill} x={540 + Number(dx)} y={830} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={175} fill={String(fill)}>DEEPFAKE</text>
          ))}
          <Pill at={T.name + 0.3} x={540} y={960} size={54} fill={vivid.yellow}>palsu buatan AI</Pill>
        </>
      ) : (
        <>
          <g transform="translate(540 950) scale(1.15)"><Presenter blank /></g>
          <clipPath id="scan"><rect width={1080} height={scanY} /></clipPath>
          <g clipPath="url(#scan)">
            <g transform="translate(540 950) scale(1.15)"><Presenter open={mouth(t)} /></g>
          </g>
          {built > 0 && built < 1 ? (
            <>
              <rect x={230} y={scanY - 5} width={620} height={10} rx={5} fill={vivid.cyan} />
              {Array.from({length: 12}).map((_, i) => {
                const q = (t * 0.7 + i / 12) % 1;
                const from = 400 + rnd(i + 5) * 500;
                return <rect key={i} x={150 + q * (310 + rnd(i) * 160)} y={from + (700 - from) * q} width={34} height={34} rx={8} fill={[vivid.yellow, vivid.pink, vivid.mint][i % 3]} />;
              })}
            </>
          ) : null}
          <g transform="translate(190 1200) scale(0.72)"><HelperRobot mood="happy" arm={t < T.soundToo ? -40 : 0} /></g>
          <Pill at={T.how + 0.2} x={190} y={990} size={56} fill={vivid.mint}>A.I.</Pill>
          {t > T.soundToo
            ? Array.from({length: 30}).map((_, k) => {
                const h = 10 + mouth(t - k * 0.025) * 100 * (0.5 + rnd(k));
                return <rect key={k} x={310 + k * 20} y={1380 - h / 2} width={12} height={h} rx={6} fill={vivid.pink} />;
              })
            : null}
          {t > T.asIf ? (
            <g transform="translate(800 560) rotate(10)">
              <rect x={-170} y={-62} width={340} height={124} rx={20} fill={vivid.ink} stroke="#ff5470" strokeWidth={12} />
              <text textAnchor="middle" dominantBaseline="central" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={80} fill="#ff5470">PALSU</text>
            </g>
          ) : null}
        </>
      )}
    </Frame>
  );
};
