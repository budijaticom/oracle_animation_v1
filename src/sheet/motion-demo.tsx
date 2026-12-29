/** One second per transition, then the camera presets and Shake. */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Classroom, FLOOR, Office} from '../backgrounds/places';
import {Person} from '../characters/Person';
import {Camera} from '../motion/Camera';
import {follow, pullOut, pushIn} from '../motion/camera-presets';
import {Shake} from '../motion/effects';
import {Transition, type TransitionKind} from '../motion/Transition';
import {useT} from '../motion/anim';
import {theme} from '../theme';

const KINDS: TransitionKind[] = ['zoom', 'whip-left', 'whip-up', 'iris', 'swipe-down', 'glitch'];
const CAMERA_FRAMES = 150;
export const MOTION_FRAMES = KINDS.length * 30 + CAMERA_FRAMES;

const Scene: React.FC<{second?: boolean; name: string; x?: number; shake?: number}> = ({second, name, x = 540, shake}) => {
  const t = useT();
  const Place = second ? Office : Classroom;
  const person = (
    <g transform={`translate(${x} ${FLOOR}) scale(1.3)`}>
      <Person role={second ? 'teacher' : 'student'} pose={x === 540 ? 'wave' : 'walk'} mood="happy" t={t} />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{overflow: 'visible'}}>
      <Place />
      {shake === undefined ? person : <Shake t={t} at={shake}>{person}</Shake>}
      <text x={540} y={200} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={70} fill="#26180e" stroke="#fff" strokeWidth={14} paintOrder="stroke">{name}</text>
    </svg>
  );
};

const CameraDemo: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const x = 260 + 560 * Math.min(1, Math.max(0, (t - 3) / 1.5));
  return (
    <Camera keys={[...pushIn(0.2, 540, 900), ...pullOut(1.6, 540, 900, 1.6), ...follow(3, 4.5, [260, 1000], [820, 1000])]}>
      <AbsoluteFill>
        <Scene name="camera + shake" x={t < 3 ? 540 : x} shake={2.6} />
      </AbsoluteFill>
    </Camera>
  );
};

export const MotionDemo: React.FC = () => (
  <AbsoluteFill>
    {KINDS.map((kind, i) => (
      <Sequence key={kind} from={i * 30} durationInFrames={30}>
        <Transition at={0.5} kind={kind} from={<Scene name={kind} />} to={<Scene second name={kind} />} />
      </Sequence>
    ))}
    <Sequence from={KINDS.length * 30} durationInFrames={CAMERA_FRAMES}>
      <CameraDemo />
    </Sequence>
  </AbsoluteFill>
);
