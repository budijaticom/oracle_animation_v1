/** The characters drawn for earlier videos. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CryptoKid} from '../characters/CryptoKid';
import {NeuronKid} from '../characters/NeuronKid';
import {Presenter} from '../characters/Presenter';
import Starfish from '../characters/Starfish';
import {TabbyCat} from '../characters/TabbyCat';
import {Worker} from '../characters/Worker';
import {theme} from '../theme';
import {fillFor, cssGradient, GradientDefs} from '../styles/gradient';

const CELLS: [string, React.ReactNode][] = [
  ['Presenter', <Presenter key="p" />],
  ['TabbyCat', <TabbyCat key="t" />],
  ['Worker', <Worker key="w" />],
  ['NeuronKid', <NeuronKid key="n" />],
  ['CryptoKid', <CryptoKid key="c" />],
  ['Starfish', <Starfish key="s" />],
];

export const OthersSheet: React.FC = () => (
  <AbsoluteFill style={{background: cssGradient('#f5edda', 'strong')}}>
    <svg width={2400} height={1900}>
      {CELLS.map(([name, node], i) => (
        <g key={name}>
          <g transform={`translate(${400 + (i % 3) * 800} ${520 + Math.floor(i / 3) * 950}) scale(0.7)`}>{node}</g>
          <text x={400 + (i % 3) * 800} y={910 + Math.floor(i / 3) * 950} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={800} fontSize={40} fill={fillFor('#26180e')}>{name}</text>
        </g>
      ))}
    </svg>
    <GradientDefs />
  </AbsoluteFill>
);
