import React from 'react';
import {Composition} from 'remotion';
import {FPS} from './theme';

import {SeminarMotivasi, SEMINAR_FRAMES} from './videos/seminar-motivasi';

/**
 * Register every video here. One <Composition> per finished video.
 *
 * Earlier videos (DeepfakeId, BintangLaut, KucingNyawa, KucingPutar, WhyAi,
 * Burnout, Crypto, Neuro, NeuralNetworkId, DeepfakeIdVivid) live in git history.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Composition
      id="SeminarMotivasi"
      component={SeminarMotivasi}
      durationInFrames={SEMINAR_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    </>
  );
};
