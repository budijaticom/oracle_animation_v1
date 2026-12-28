import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import type {Narration} from '../audio/types';
import {BeatView, CLAMP, PaperStage, deskLook} from '../components/primitives/KineticKit';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {SfxCue} from '../audio/SfxCue';
import {beats, DURATION_FRAMES, malam, sfx} from './takut-gelap-beats';
import {MonsterEyes} from './takut-gelap-fx';
import {findPhrase} from '../lib/kinetic-gen';
import narrationJson from '../../public/narration/takutgelap/narration.json';

const narration = narrationJson as Narration;

/** Look: object-on-desk collage (tab header, plain night paper, roomier grid). */
const look = deskLook(malam);

/** Word timing for the first occurrence of `phrase`, or null if not spoken. */
const wordAt = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  return i === null ? null : narration.words[i];
};

/**
 * "Kenapa kita takut gelap?" rev 2 — ~31s vertical explainer, Bahasa Indonesia
 * (id-ID-GadisNeural). Same wiring as rev 1, plus three stage-level moves
 * that keep the frame alive (beats themselves are voice-locked data in
 * `takut-gelap-beats.tsx`):
 *   1. slow Ken Burns zoom across the whole composition (1.00 → 1.06),
 *   2. a "lights out" darkness dip while "Di gelap, mata kita buta" is spoken,
 *   3. monster eyes blinking in the dark from "bayangan jadi…" until the
 *      payoff ("yang tidak terlihat" made literal).
 */

const S = (t: number) => Math.round(t * 30);

// Darkness dip frames, from the narration itself (not hand-timed):
const diGelap = wordAt('Di gelap');
const buta = wordAt('mata kita buta');
const DARK_IN0 = S((diGelap?.t0 ?? 6.36) - 0.25);
const DARK_IN1 = S((diGelap?.t0 ?? 6.36) + 0.6);
const DARK_HOLD = S((buta?.t1 ?? 8.29) + 0.4);
const DARK_OUT = S((buta?.t1 ?? 8.29) + 1.05);

// Monster eyes window: appear shortly after "bayangan jadi", leave before payoff.
const bayangan = wordAt('bayangan jadi');
const terlihat = wordAt('tidak terlihat');
const EYES_FROM = S((bayangan?.t0 ?? 15.0) + 0.3);
const EYES_TO = S((terlihat?.t1 ?? 21.9) + 0.4);

export const TakutGelap: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, DURATION_FRAMES], [1, 1.06], CLAMP);
  const dark = interpolate(frame, [DARK_IN0, DARK_IN1, DARK_HOLD, DARK_OUT], [0, 0.5, 0.5, 0], CLAMP);

  return (
    <AbsoluteFill style={{backgroundColor: malam.paper}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 55%'}}>
        <PaperStage palette={malam} background="plain" />
        {beats.map((b, i) => (
          <Sequence key={i} from={S(b.start)} durationInFrames={S(b.end - b.start)}>
            <BeatView beat={b} palette={malam} look={look} total={beats.length} index={i} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <MonsterEyes palette={malam} from={EYES_FROM} to={EYES_TO} />
      {/* "lights out" — the dip during "Di gelap, mata kita buta" */}
      <AbsoluteFill style={{backgroundColor: '#05070d', opacity: dark, pointerEvents: 'none'}} />
      <Audio src={staticFile(narration.audio)} volume={0.9} />
      {sfx.map((c, i) => (
        <SfxCue key={i} at={S(c.at)} name={c.name} volume={c.volume} />
      ))}
      <KaraokeCaption
        words={narration.words}
        wordsPerLine={3}
        bottom={330}
        textSize={58}
        highlightColor={malam.accent}
        baseColor={malam.ink}
        textShadow="none"
        hidden={frame >= S(26.5)}
      />
    </AbsoluteFill>
  );
};

export default TakutGelap;
