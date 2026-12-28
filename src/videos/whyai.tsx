import React from 'react';
import type {Narration} from '../audio/types';
import {Kinetic, posterLook} from '../components/primitives/KineticKit';
import {beats, blueprint, sfx} from './whyai-beats';
import narrationJson from '../../public/narration/whyai/narration.json';

const narration = narrationJson as Narration;

/**
 * "Why is AI getting smarter and faster?" — ~45s vertical explainer
 * (English). Data-only build on the KineticKit: beats + SFX live in
 * `whyai-beats`, `Kinetic` renders them.
 * Look: full-bleed poster — blueprint palette (pale drafting blue, deep navy
 * ink, drafting-orange accent), hard cuts, two bespoke custom charts.
 */
export const WhyAi: React.FC = () => {
  return (
    <Kinetic
      beats={beats}
      palette={blueprint}
      look={posterLook(blueprint)}
      sfx={sfx}
      audio={narration.audio}
      words={narration.words}
      captionsHiddenFrom={42.9}
    />
  );
};

export default WhyAi;