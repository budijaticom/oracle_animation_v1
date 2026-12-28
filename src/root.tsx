import React from 'react';
import {Composition} from 'remotion';
import {FPS} from './theme';
import {KucingPutar, PUTAR_FRAMES} from './videos/kucing-putar';
import {KucingNyawa} from './videos/kucing-nyawa';
import {DURATION_FRAMES as KucingNyawaFrames} from './videos/kucing-nyawa-beats';
import {BintangLaut, BINTANG_FRAMES} from './videos/bintang-laut';
import {DURATION_FRAMES as WhyAiFrames} from './videos/whyai-beats';
import {WhyAi} from './videos/whyai';
import {Burnout, BURNOUT_FRAMES} from './videos/burnout';

/**
 * Register every video here. One <Composition> per finished video.
 *
 * Reset (2026-12-28): only the latest video is kept on the tip; the
 * earlier ones (Intro demo, HowMLWorks, AiReplace, Ghosts, AiMistake,
 * VectorDb, TakutGelap, ToonLab) live in git history.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Composition
      id="KucingPutar"
      component={KucingPutar}
      durationInFrames={PUTAR_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="BintangLaut"
      component={BintangLaut}
      durationInFrames={BINTANG_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="KucingNyawa"
      component={KucingNyawa}
      durationInFrames={KucingNyawaFrames} // derived from the generated timeline
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
    <Composition
      id="WhyAi"
      component={WhyAi}
      durationInFrames={WhyAiFrames} // derived from the generated timeline
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Burnout"
      component={Burnout}
      durationInFrames={BURNOUT_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    </>
  );
};
