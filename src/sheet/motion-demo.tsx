/** One second per transition, then the camera presets and Shake. */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Classroom, FLOOR, Office} from '../backgrounds/places';
import {Person} from '../characters/Person';
import {Camera} from '../motion/Camera';
import {follow, panFollow, pullBackReveal, pullOut, pushIn, rackFocus, zoomPunch} from '../motion/camera-presets';
import {Shake} from '../motion/effects';
import {Transition, type TransitionKind} from '../motion/Transition';
import {prog, useT} from '../motion/anim';
import {Stick} from '../motion/draw';
import {FocusRing} from '../motion/focus';
import {BlurredForeground, ParallaxBackground} from '../motion/layers';
import {GroundShadow} from '../motion/shadow';
import {MorphShape, Wipe} from '../motion/shape-transitions';
import {StudentKid} from '../characters/StudentKid';
import {theme} from '../theme';
import {fillFor, cssGradient, GradientDefs} from '../styles/gradient';

const KINDS: TransitionKind[] = ['zoom', 'whip-left', 'whip-up', 'iris', 'swipe-down', 'glitch'];
const CAMERA_FRAMES = 150;
export const MOTION_FRAMES = KINDS.length * 30 + CAMERA_FRAMES + 150;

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
      <text x={540} y={200} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={70} fill={fillFor('#26180e')} stroke={fillFor('#fff')} strokeWidth={14} paintOrder="stroke">{name}</text>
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

/** Default motion helpers: focus, morph, draw-on, ground shadow, wipe, layers. */
export const MotionHelpersDemo: React.FC = () => {
  const t = useT();
  const focus = rackFocus(prog(t, 0.4, 1.4) * (1 - prog(t, 3.8, 4.6)));
  const ballX = 300 + prog(t, 0.2, 2.2) * 420;
  const ballY = 1120 - Math.abs(Math.sin(t * 3.2)) * 180 * (1 - prog(t, 2.2, 3));
  const kidX = 210 + prog(t, 0, 1.6) * 150;
  return (
    <AbsoluteFill style={{background: cssGradient('#f2ecdc', 'strong'), overflow: 'hidden'}}>
      <ParallaxBackground t={t} camX={540 + Math.sin(t) * 60} blur={focus.backgroundBlur} color="#e2ece4" />
      <Camera
        keys={[
          ...pushIn(0, 620, 980, 1.25, 1.2),
          ...panFollow(1.4, 2.6, [500, 980], [620, 980], 1.3),
          ...zoomPunch(3, 650, 980, 1.55, 0.5),
          ...pullBackReveal(4, 650, 980, 1.45, 0.9),
        ]}
      >
        <AbsoluteFill>
          <svg width={1080} height={1920} style={{overflow: 'visible'}}>
            <MorphShape
              p={prog(t, 0.7, 1.7)}
              center={[700, 930]}
              radius={270}
              points={[[700, 650], [812, 930], [920, 1190], [700, 1190], [480, 1190], [588, 930]]}
              opacity={0.9}
            />
            <Stick x1={480} y1={1190} x2={700} y2={650} p={prog(t, 1.2, 2)} />
            <Stick x1={700} y1={650} x2={920} y2={1190} p={prog(t, 1.7, 2.5)} />
            <Stick x1={480} y1={1190} x2={920} y2={1190} p={prog(t, 2.2, 3)} />
            <GroundShadow x={ballX} surfaceY={1190} objectBottomY={ballY + 72} radius={72} />
            <g transform={`translate(${ballX} ${ballY}) rotate(${t * 140})`}>
              <circle r={72} fill={fillFor('#d94a2b')} stroke={fillFor('#2b2320')} strokeWidth={9} />
              <path d="M-72 0 Q0 -52 72 0" fill="none" stroke={fillFor('#fff8ea')} strokeWidth={11} />
            </g>
            <FocusRing x={ballX} y={ballY} r={104} t={t} opacity={focus.focusOpacity} />
            <g transform={`translate(${kidX} 790) scale(0.62)`}>
              <StudentKid body="full" pose={t < 1.6 ? 'walk' : 'stand'} mood={t > 3 ? 'surprised' : 'curious'} t={t} />
            </g>
          </svg>
        </AbsoluteFill>
      </Camera>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <text x={470} y={210} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={64} fill={fillFor('#26180e')} stroke={fillFor('#fff')} strokeWidth={14} paintOrder="stroke">
          motion helpers
        </text>
      </svg>
      <BlurredForeground t={t} amount={focus.foregroundAmount} />
      <Wipe t={t} at={3.55} color="#3b7d84" />
      <GradientDefs />
    </AbsoluteFill>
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
    <Sequence from={KINDS.length * 30 + CAMERA_FRAMES} durationInFrames={150}>
      <MotionHelpersDemo />
    </Sequence>
    <GradientDefs />
  </AbsoluteFill>
);
