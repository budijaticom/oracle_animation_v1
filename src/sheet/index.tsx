/** Character sheet: every mood on one still. Run `npm run sheet`, then look at out/characters.png. */
import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import {HelperRobot} from '../characters/HelperRobot';
import {Mood, StudentKid} from '../characters/StudentKid';
import {theme} from '../theme';
import '../lib/fonts';
import {PeopleSheet, PlacesSheet, PropsSheet} from './gallery';
import {MotionDemo, MotionHelpersDemo, MOTION_FRAMES} from './motion-demo';
import {OthersSheet} from './others';
import {RigSheet, RIGS_HEIGHT} from './rigs';
import {KidsCastSample} from './kids-cast';
import {GradientSheet} from './gradient';
import {EmojiSheet} from './emoji';
import {fillFor, cssGradient, GradientDefs} from '../styles/gradient';

const MOODS: Mood[] = ['neutral', 'happy', 'curious', 'surprised', 'sad'];
const EXTRA = ['blink', 'look / wave'];

const Sheet: React.FC = () => (
  <AbsoluteFill style={{background: cssGradient('#f5edda', 'strong')}}>
    <svg width={1600} height={2480}>
      {[...MOODS, ...EXTRA].map((label, i) => {
        const mood = MOODS[i] ?? 'happy';
        const blink = label === 'blink';
        const shown = blink ? 'neutral' : mood;
        const waving = label === 'look / wave';
        return (
          <g key={label} transform={`translate(0 ${i * 350})`}>
            <text x={60} y={170} fontFamily={theme.fonts.sans} fontSize={44} fontWeight={800} fill={fillFor('#26180e')}>{label}</text>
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
    <GradientDefs />
  </AbsoluteFill>
);

registerRoot(() => (
  <>
    <Composition id="CharacterSheet" component={Sheet} durationInFrames={1} fps={30} width={1600} height={2480} />
    <Composition id="People" component={PeopleSheet} durationInFrames={1} fps={30} width={2000} height={2500} />
    <Composition id="Places" component={PlacesSheet} durationInFrames={1} fps={30} width={3780} height={960} />
    <Composition id="Props" component={PropsSheet} durationInFrames={1} fps={30} width={2000} height={2660} />
    <Composition id="Others" component={OthersSheet} durationInFrames={1} fps={30} width={2400} height={1900} />
    <Composition id="Rigs" component={RigSheet} durationInFrames={1} fps={30} width={2400} height={RIGS_HEIGHT} />
    <Composition id="KidsCast" component={KidsCastSample} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="MotionDemo" component={MotionDemo} durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Gradient" component={GradientSheet} durationInFrames={1} fps={30} width={2000} height={2000} />
    <Composition id="Emoji" component={EmojiSheet} durationInFrames={1} fps={30} width={1600} height={1800} />
    <Composition id="MotionHelpers" component={MotionHelpersDemo} durationInFrames={150} fps={30} width={1080} height={1920} />
  </>
));
