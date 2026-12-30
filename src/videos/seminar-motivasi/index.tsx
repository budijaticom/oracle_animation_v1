/** SeminarMotivasi: timing and scene order only. Pictures live in ./scenes. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {SfxCue} from '../../audio/SfxCue';
import {KaraokeCaption} from '../../components/primitives/KaraokeCaption';
import {useT} from '../../motion/anim';
import {Transition, type TransitionKind} from '../../motion/Transition';
import {P} from './kit';
import {Answer} from './scenes/Answer';
import {Apply} from './scenes/Apply';
import {DoorScene} from './scenes/Door';
import {Fade} from './scenes/Fade';
import {Hook} from './scenes/Hook';
import {NotInstan} from './scenes/NotInstan';
import {OneLesson} from './scenes/OneLesson';
import {OneThing} from './scenes/OneThing';
import {Others} from './scenes/Others';
import {Payoff1} from './scenes/Payoff1';
import {Payoff2} from './scenes/Payoff2';
import {Perspective} from './scenes/Perspective';
import {Potential} from './scenes/Potential';
import {Question} from './scenes/Question';
import {Step} from './scenes/Step';
import {TooMany} from './scenes/TooMany';
import {FPS} from '../../theme';
import {T, narration} from './timing';
import {cssGradient, GradientDefs} from '../../styles/gradient';

export const SEMINAR_FRAMES = Math.ceil((narration.duration + 1.6) * FPS);

const SCENES: {at: number; kind?: TransitionKind; Scene: React.FC}[] = [
  {at: 0, Scene: Hook},
  {at: T.tapi, Scene: Fade},
  {at: T.question, kind: 'zoom', Scene: Question},
  {at: T.answer, kind: 'iris', Scene: Answer},
  {at: T.bukan, kind: 'whip-left', Scene: NotInstan},
  {at: T.tempat, kind: 'zoom', Scene: Perspective},
  {at: T.mendengar, Scene: Others},
  {at: T.menyadari, Scene: Potential},
  {at: T.namun, Scene: OneThing},
  {at: T.motivasi, kind: 'iris', Scene: DoorScene},
  {at: T.menentukan, Scene: Step},
  {at: T.jadi, kind: 'whip-left', Scene: TooMany},
  {at: T.ambil, kind: 'zoom', Scene: OneLesson},
  {at: T.terapkan, Scene: Apply},
  {at: T.karena, Scene: Payoff1},
  {at: T.tetapi, kind: 'zoom', Scene: Payoff2},
];

const HALF = 0.25;

export const SeminarMotivasi: React.FC = () => {
  const t = useT();
  let i = 0;
  SCENES.forEach((s, n) => {
    // Only a transition needs lead time; a hard cut lands on the spoken word.
    if (t >= s.at - (s.kind ? HALF : 0)) i = n;
  });
  const {at, kind, Scene} = SCENES[i];
  const Prev = i > 0 ? SCENES[i - 1].Scene : null;
  return (
    <AbsoluteFill style={{background: cssGradient(P.paper, 'strong')}}>
      {Prev && kind && t < at + HALF ? (
        <Transition at={at} kind={kind} seconds={HALF * 2} from={<Prev />} to={<Scene />} />
      ) : (
        <Scene />
      )}
      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      {SCENES.slice(1).map((s) =>
        s.kind ? (
          <SfxCue key={s.at} at={Math.round((s.at - HALF) * FPS)} name="whoosh" volume={0.26} />
        ) : null
      )}
      <KaraokeCaption
        words={narration.words}
        bottom={340}
        textSize={46}
        wordsPerLine={4}
        highlightColor={P.accent}
        baseColor={P.ink}
        inactiveOpacity={0.45}
        scrim={P.cream}
      />
      <GradientDefs />
    </AbsoluteFill>
  );
};
