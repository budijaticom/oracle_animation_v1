import React from 'react';
import type {Narration} from '../audio/types';
import {Kinetic, posterLook} from '../components/primitives/KineticKit';
import {beats, kucing, sfx} from './kucing-nyawa-beats';
import narrationJson from '../../public/narration/kucing/narration.json';

const narration = narrationJson as Narration;

/**
 * "Kenapa kucing disebut punya sembilan nyawa?" — ~39s vertical explainer
 * (Bahasa Indonesia). Data-only build on the KineticKit: beats + SFX live in
 * `kucing-nyawa-beats`, `Kinetic` renders them.
 * Look: full-bleed poster — centred type, no chrome (folk-myth payoff).
 * Captions stay until the VO ends, then hide for the silent end card.
 */
export const KucingNyawa: React.FC = () => {
  return (
    <Kinetic
      beats={beats}
      palette={kucing}
      look={posterLook(kucing)}
      sfx={sfx}
      audio={narration.audio}
      words={narration.words}
      captionsHiddenFrom={34.9}
    />
  );
};

export default KucingNyawa;
