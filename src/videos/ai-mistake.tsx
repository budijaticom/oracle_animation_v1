import React from 'react';
import type {Narration} from '../audio/types';
import {Kinetic, reportLook} from '../components/primitives/KineticKit';
import {beats, sfx, risograph} from './ai-mistake-beats';
import narrationJson from '../../public/narration/aimistake/narration.json';

const narration = narrationJson as Narration;

/**
 * "AI can make mistakes — know your fundamentals" — 90s vertical explainer.
 * 1080x1920 @ 30fps, 2700 frames (84.2s of VO + a 6s hold on the end card).
 *
 * Built on the KineticKit: this file is just the wiring — the 18 beats + SFX
 * live in `ai-mistake-beats.ts` as data, and `Kinetic` renders them.
 * Look: technical report — a graded exam paper fits the topic.
 */
export const AiMistake: React.FC = () => {
  return (
    <Kinetic
      beats={beats}
      palette={risograph}
      look={reportLook(risograph)}
      sfx={sfx}
      audio={narration.audio}
      words={narration.words}
      captionsHiddenFrom={69.5}
    />
  );
};

export default AiMistake;
