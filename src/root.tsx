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
import {Crypto, CRYPTO_FRAMES} from './videos/crypto';
import {Neuro, NEURO_FRAMES} from './videos/neuro';
import {NeuralNetworkId, NID_FRAMES} from './videos/neuralnetwork-id';
import {DeepfakeId, DEEPFAKE_FRAMES} from './videos/deepfake-id';

import {DeepfakeIdVivid, DFV_FRAMES} from './videos/deepfake-id-vivid';
import {SeminarMotivasi, SEMINAR_FRAMES} from './videos/seminar-motivasi';

/**
 * Register every video here. One <Composition> per finished video.
 *
 * Reset (2026-12-28): only the latest videos are kept on the tip; the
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
    <Composition
      id="Crypto"
      component={Crypto}
      durationInFrames={CRYPTO_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Neuro"
      component={Neuro}
      durationInFrames={NEURO_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="NeuralNetworkId"
      component={NeuralNetworkId}
      durationInFrames={NID_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="DeepfakeId"
      component={DeepfakeId}
      durationInFrames={DEEPFAKE_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition id="DeepfakeIdVivid" component={DeepfakeIdVivid} durationInFrames={DFV_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SeminarMotivasi" component={SeminarMotivasi} durationInFrames={SEMINAR_FRAMES} fps={FPS} width={1080} height={1920} />
    </>
  );
};
