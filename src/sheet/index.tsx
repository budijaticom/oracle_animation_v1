/** Character sheet: every mood on one still. Run `npm run sheet`, then look at out/characters.png. */
import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import {HelperRobot} from '../components/brand/HelperRobot';
import {Mood, StudentKid} from '../components/brand/StudentKid';
import {theme} from '../theme';
import '../lib/fonts';

const MOODS: Mood[] = ['neutral', 'happy', 'curious', 'surprised', 'sad'];
const EXTRA = ['blink', 'look / wave'];

const Sheet: React.FC = () => (
  <AbsoluteFill style={{background: '#f5edda'}}>
    <svg width={1600} height={2480}>
      {[...MOODS, ...EXTRA].map((label, i) => {
        const mood = MOODS[i] ?? 'happy';
        const blink = label === 'blink';
        const shown = blink ? 'neutral' : mood;
        const waving = label === 'look / wave';
        return (
          <g key={label} transform={`translate(0 ${i * 350})`}>
            <text x={60} y={170} fontFamily={theme.fonts.sans} fontSize={44} fontWeight={800} fill="#26180e">{label}</text>
            <g transform="translate(620 210) scale(0.42)">
              <StudentKid mood={shown} blink={blink} look={waving ? 1 : 0} wave={waving ? -8 : undefined} />
            </g>
            <g transform="translate(1180 140) scale(0.55)">
              <HelperRobot mood={shown} blink={blink} arm={waving ? -45 : 0} />
            </g>
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

registerRoot(() => <Composition id="CharacterSheet" component={Sheet} durationInFrames={1} fps={30} width={1600} height={2480} />);
