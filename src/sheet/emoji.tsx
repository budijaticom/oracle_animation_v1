/** Compares the emoji sets beside the cast, so one set can be chosen per video. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DiningRoom, FLOOR} from '../backgrounds/places';
import {Toddler} from '../characters/KidsCast';
import {Emoji, EmojiId} from '../props/Emoji';
import {cssGradient, fillFor, GradientDefs} from '../styles/gradient';
import {theme} from '../theme';

const FOODS = [
  ['banana', '1f34c'],
  ['carrot', '1f955'],
  ['broccoli', '1f966'],
  ['egg', '1f95a'],
  ['fish', '1f41f'],
  ['avocado', '1f951'],
];
const SETS = ['fluent', 'noto', 'twemoji', 'openmoji'];

export const EmojiSheet: React.FC = () => (
  <AbsoluteFill style={{background: cssGradient('#f5edda', 'strong')}}>
    <svg width={1600} height={1800}>
      {SETS.map((set, row) => (
        <g key={set} transform={`translate(0 ${120 + row * 220})`}>
          <text x={40} y={14} fontFamily={theme.fonts.sans} fontWeight={800} fontSize={40} fill={fillFor('#26180e')}>
            {set}
          </text>
          {FOODS.map(([name, code], i) => (
            <Emoji key={name} id={`${set}:${set === 'fluent' || set === 'noto' ? name : code}` as EmojiId} x={340 + i * 220} size={170} />
          ))}
        </g>
      ))}
      {SETS.map((set, i) => {
        const ids = FOODS.slice(0, 3).map(([name, code]) => `${set}:${set === 'fluent' || set === 'noto' ? name : code}` as EmojiId);
        return (
          <svg key={set} x={i * 400} y={1060} width={396} height={704} viewBox="0 0 1080 1920">
            <DiningRoom />
            <g transform={`translate(360 ${FLOOR}) scale(1.2)`}>
              <Toddler pose="sit-highchair" mood="curious" />
            </g>
            {ids.map((id, k) => (
              <Emoji key={id} id={id} x={645 + k * 140} y={FLOOR - 235} size={150} />
            ))}
            <text x={540} y={1800} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={90} fill={fillFor('#26180e')}>
              {set}
            </text>
          </svg>
        );
      })}
    </svg>
    <GradientDefs />
  </AbsoluteFill>
);
