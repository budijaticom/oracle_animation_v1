import React from 'react';
import type {Narration} from '../audio/types';
import {Kinetic, posterLook} from '../components/primitives/KineticKit';
import {beats, sfx, rio} from './vector-db-beats';
import narrationJson from '../../public/narration/vecdb/narration.json';

const narration = narrationJson as Narration;

/**
 * "What is a vector database?" — 30s vertical explainer.
 * 1080x1920 @ 30fps, 900 frames (25.1s of VO + a ~5s hold on the end card).
 *
 * Pure-data build on the KineticKit: beats + SFX live in `vector-db-beats`,
 * `Kinetic` renders them. No hand-written scene components.
 * Look: full-bleed poster — huge centred type, no header (concept payoff).
 */
export const VectorDb: React.FC = () => {
  return (
    <Kinetic
      beats={beats}
      palette={rio}
      look={posterLook(rio)}
      sfx={sfx}
      audio={narration.audio}
      words={narration.words}
      captionsHiddenFrom={24.6}
    />
  );
};

export default VectorDb;
