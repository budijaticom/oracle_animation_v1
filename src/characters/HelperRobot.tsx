import React from 'react';
import type {Mood} from './StudentKid';
import {fillFor, SoftHighlight, type ShadeMode} from '../styles/gradient';

export const ROBOT = {
  line: '#2a1a12',
  shell: '#f7f1e3',
  joint: '#b9ac95',
  trim: '#3b7d84',
  screen: '#22303d',
  face: '#bfe8d4',
  alert: '#f08a6b',
  lamp: '#e2a13b',
};

type Props = {
  mood?: Mood;
  blink?: boolean;
  /** Right arm angle in degrees; 0 hangs out to the side, about -45 is a raised wave. Limited to -50..90 so the hand stays in view. */
  arm?: number;
  /** Gradient shading by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

const Face: React.FC<{mood: Mood; blink?: boolean; shade?: ShadeMode}> = ({mood, blink, shade = 'gradient'}) => {
  const colour = mood === 'sad' ? ROBOT.alert : ROBOT.face;
  const stroke = {fill: 'none', stroke: fillFor(colour, {mode: shade}), strokeWidth: 13, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const tall = mood === 'surprised' ? 36 : 28;
  return (
    <g>
      {[-50, 50].map((x, i) =>
        mood === 'happy' ? (
          <path key={x} d={`M${x - 24} -15 L${x} -40 L${x + 24} -15`} {...stroke} />
        ) : (
          <ellipse key={x} cx={x} cy={-25} rx={20} ry={blink ? 4 : mood === 'curious' && i === 1 ? 36 : tall} fill={fillFor(colour, {mode: shade})} />
        ),
      )}
      {mood === 'surprised' ? (
        <circle cy={38} r={17} {...stroke} />
      ) : (
        <path d={mood === 'sad' ? 'M-26 45 Q0 20 26 45' : mood === 'curious' ? 'M-18 38 L22 30' : 'M-28 30 Q0 58 28 30'} {...stroke} />
      )}
    </g>
  );
};

/** Small floating robot, origin at the centre of the head, about 520 px tall. */
export const HelperRobot: React.FC<Props> = ({mood = 'neutral', blink, arm = 0, shade = 'gradient'}) => {
  const {line, shell, joint, trim, screen, lamp} = ROBOT;
  const ink = {stroke: fillFor(line, {mode: shade}), strokeWidth: 11, strokeLinejoin: 'round' as const};
  const limb = (d: string, hand: [number, number]) => (
    <>
      <path d={d} stroke={fillFor(line, {mode: shade})} strokeWidth={48} strokeLinecap="round" />
      <path d={d} stroke={fillFor(joint, {mode: shade})} strokeWidth={28} strokeLinecap="round" />
      <circle cx={hand[0]} cy={hand[1]} r={30} fill={fillFor(shell, {mode: shade})} {...ink} />
    </>
  );
  return (
    <g>
      <path d="M0 -130 V-185" stroke={fillFor(line, {mode: shade})} strokeWidth={16} />
      <circle cy={-200} r={24} fill={fillFor(lamp, {mode: shade, kind: 'radial', strength: 'strong'})} {...ink} />
      <rect x={-95} y={110} width={190} height={150} rx={60} fill={fillFor(shell, {mode: shade})} {...ink} />
      <circle cy={175} r={30} fill={fillFor(trim, {mode: shade})} {...ink} />
      {limb('M-95 150 L-165 185', [-172, 188])}
      <g transform={`translate(95 150) rotate(${Math.max(-50, Math.min(90, arm))})`}>{limb('M0 0 L80 20', [90, 23])}</g>
      {[-175, 135].map((x) => <rect key={x} x={x} y={-40} width={40} height={90} rx={18} fill={fillFor(trim, {mode: shade})} {...ink} />)}
      <rect x={-150} y={-135} width={300} height={250} rx={90} fill={fillFor(shell, {mode: shade})} {...ink} />
      <rect x={-115} y={-90} width={230} height={160} rx={55} fill={fillFor(screen, {mode: shade, strength: 'strong'})} {...ink} />
      {shade === 'gradient' ? <SoftHighlight cx={-58} cy={-58} rx={70} ry={34} opacity={0.28} /> : null}
      <Face mood={mood} blink={blink} shade={shade} />
    </g>
  );
};
