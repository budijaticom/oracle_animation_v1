/** DeepfakeIdVivid: timing and scene order only. The pictures live in ./scenes. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {SfxCue} from '../../audio/SfxCue';
import {KaraokeCaption} from '../../components/primitives/KaraokeCaption';
import {useT} from '../../motion/anim';
import {Transition, type TransitionKind} from '../../motion/Transition';
import {vivid} from '../../styles/vivid';
import {Dangers} from './scenes/Dangers';
import {FakeCall} from './scenes/FakeCall';
import {GoodAndBad} from './scenes/GoodAndBad';
import {Hook} from './scenes/Hook';
import {HowItsMade} from './scenes/HowItsMade';
import {Payoff} from './scenes/Payoff';
import {Protect} from './scenes/Protect';
import {Reveal} from './scenes/Reveal';
import {T, narration} from './timing';

const FPS = 30;
export const DFV_FRAMES = Math.ceil((narration.duration + 1.6) * FPS);

const SCENES: {at: number; kind?: TransitionKind; Scene: React.FC}[] = [
  {at: 0, Scene: Hook},
  {at: T.but, kind: 'zoom', Scene: Reveal},
  {at: T.name, kind: 'zoom', Scene: HowItsMade},
  {at: T.goodUse, kind: 'whip-left', Scene: GoodAndBad},
  {at: T.dangers, kind: 'whip-up', Scene: Dangers},
  {at: T.imagine, kind: 'iris', Scene: FakeCall},
  {at: T.protect, kind: 'whip-up', Scene: Protect},
  {at: T.era, kind: 'zoom', Scene: Payoff},
];

const HALF = 0.25;

export const DeepfakeIdVivid: React.FC = () => {
  const t = useT();
  let i = 0;
  SCENES.forEach((s, n) => { if (t >= s.at - HALF) i = n; });
  const {at, kind, Scene} = SCENES[i];
  const Prev = i > 0 ? SCENES[i - 1].Scene : null;
  return (
    <AbsoluteFill style={{backgroundColor: vivid.ink}}>
      {Prev && kind && t < at + HALF ? (
        // The scenes read the clock themselves, so both keep moving during the cut.
        <Transition at={at} kind={kind} seconds={HALF * 2} from={<Prev />} to={<Scene />} />
      ) : (
        <Scene />
      )}
      <div style={{position: 'absolute', top: 70, left: 60, width: 960, height: 10, borderRadius: 5, background: '#ffffff33'}}>
        <div style={{width: `${Math.min(100, (t / narration.duration) * 100)}%`, height: 10, borderRadius: 5, background: vivid.yellow}} />
      </div>
      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      {SCENES.slice(1).map((s) => (
        <SfxCue key={s.at} at={Math.round((s.at - HALF) * FPS)} name="whoosh" volume={0.3} />
      ))}
      <KaraokeCaption words={narration.words} bottom={300} textSize={52} wordsPerLine={4} highlightColor={vivid.yellow} baseColor={vivid.white} inactiveOpacity={0.9} scrim={vivid.ink} />
    </AbsoluteFill>
  );
};
