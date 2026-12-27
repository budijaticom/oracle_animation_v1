import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

type SfxCueProps = {
  /** Composition frame at which the sound starts. */
  at: number;
  /** Sound name from public/sfx/<name>.wav (run `npm run sfx` to build). */
  name: string;
  /** Volume 0–1. Default 0.6. */
  volume?: number;
  /** How long the sound is allowed to play (frames). Default 90 (3s). */
  durationInFrames?: number;
};

/**
 * One-shot sound effect at a specific frame. Synthesised by `npm run sfx`:
 * pop, whoosh, bass-hit, riser, shimmer, ding, tick, pad.
 */
export const SfxCue: React.FC<SfxCueProps> = ({at, name, volume = 0.6, durationInFrames = 90}) => {
  return (
    <Sequence from={at} durationInFrames={durationInFrames} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
    </Sequence>
  );
};

export default SfxCue;
