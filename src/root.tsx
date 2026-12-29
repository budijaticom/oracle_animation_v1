import React from 'react';
import {Composition} from 'remotion';
import {FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from './theme';

import {SeminarMotivasi, SEMINAR_FRAMES} from './videos/seminar-motivasi';
import {KeyboardLayouts, KEYBOARD_LAYOUTS_FRAMES} from './videos/keyboard';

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
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
    <Composition
      id="KeyboardLayouts"
      component={KeyboardLayouts}
      durationInFrames={KEYBOARD_LAYOUTS_FRAMES}
      fps={FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
    </>
  );
};
