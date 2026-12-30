/**
 * Chibi kids cast in the notebook style: big head, round cheeks, short limbs,
 * complete hands and feet. Every character uses the floor as its origin:
 * place the group at y = FLOOR and scale the whole group. The exceptions are
 * Baby pose="held", whose origin is below the dangling feet, and the
 * high-chair poses, which include the chair and still end at the floor.
 */
import React from 'react';
import {Cup, HighChair, Plate, Spoon} from '../props/parenting';

export type KidsMood = 'neutral' | 'happy' | 'laugh' | 'cry' | 'sleepy' | 'surprised' | 'sad' | 'curious';
export type KidsHair = 'boy' | 'girl' | 'tuft' | 'none';
export type ToddlerPose = 'stand' | 'waddle' | 'sit-floor' | 'sit-highchair' | 'reach' | 'push-plate' | 'turn-head' | 'hug';
export type ToddlerHold = 'none' | 'cup' | 'spoon' | 'toy';
export type BabyPose = 'lie' | 'tummy' | 'crawl' | 'sit' | 'held' | 'highchair' | 'reach';
export type PreschoolPose = 'stand' | 'walk' | 'run' | 'sit' | 'point' | 'turn';
export type PreschoolHold = 'none' | 'book' | 'toy';

export const TODDLER_HEIGHT = 540;
export const BABY_SIT_HEIGHT = 430;
export const PRESCHOOL_HEIGHT = 650;

const INK = '#2a1a12';
const MOUTH = '#8c2f45';
const line = {stroke: INK, strokeWidth: 9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

type Pt = [number, number];
type Common = {
  mood?: KidsMood;
  hair?: KidsHair;
  skin?: string;
  hairColor?: string;
  outfit?: string;
  bottom?: string;
  shoe?: string;
  /** Seconds. Drives walk, crawl, kicking, blinking and small reactions. */
  t?: number;
  /** -1 faces left, 1 faces right. */
  facing?: 1 | -1;
  blink?: boolean;
  /** Ground shadow on the origin floor line. Turn off when a parent holds the child. */
  shadow?: boolean;
};

const path = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

const Limb: React.FC<{points: Pt[]; colour: string; width: number}> = ({points, colour, width}) => (
  <>
    <path d={path(points)} fill="none" stroke={INK} strokeWidth={width + 16} strokeLinecap="round" strokeLinejoin="round" />
    <path d={path(points)} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const Hand: React.FC<{at: Pt; skin: string; r?: number}> = ({at, skin, r = 27}) => (
  <circle cx={at[0]} cy={at[1]} r={r} fill={skin} {...line} />
);

const Shoe: React.FC<{at: Pt; colour: string; flip?: boolean}> = ({at, colour, flip}) => (
  <g transform={`translate(${at[0]} ${at[1]}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-38 0 q-4 -34 30 -38 l42 3 q34 4 34 22 q0 14 -22 15 l-70 3 q-15 0 -14 -5 Z" fill={colour} {...line} />
    <path d="M-40 3 h108" stroke={INK} strokeWidth={11} strokeLinecap="round" />
  </g>
);

const Shadow: React.FC<{rx: number; show?: boolean}> = ({rx, show = true}) =>
  show ? <ellipse cx={8} cy={2} rx={rx} ry={17} fill="#000" opacity={0.16} /> : null;

const Face: React.FC<{
  mood: KidsMood;
  blink: boolean;
  look?: number;
  pacifier?: boolean;
  turn?: number;
}> = ({mood, blink, look = 0, pacifier, turn = 0}) => {
  const closed = blink || mood === 'sleepy' || mood === 'laugh';
  const browY = mood === 'surprised' ? -78 : mood === 'cry' || mood === 'sad' ? -48 : -62;
  const eyeY = -18;
  return (
    <g transform={`translate(${turn * 28} 0)`}>
      <ellipse cx={-92} cy={34} rx={30} ry={18} fill="#e89279" opacity={0.72} />
      <ellipse cx={92} cy={34} rx={30} ry={18} fill="#e89279" opacity={0.72} />
      {[-52, 52].map((x) => (
        <g key={x}>
          <path
            d={`M${x - 25} ${browY + (mood === 'cry' || mood === 'sad' ? (x < 0 ? 12 : -8) : 0)} q25 ${mood === 'curious' && x > 0 ? -18 : -8} 50 0`}
            fill="none"
            stroke={INK}
            strokeWidth={8}
            strokeLinecap="round"
          />
          {closed ? (
            <path d={`M${x - 24} ${eyeY} q24 ${mood === 'laugh' ? -22 : 16} 48 0`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={x} cy={eyeY} rx={23} ry={29} fill="#fff" stroke={INK} strokeWidth={5} />
              <circle cx={x + look * 8 + turn * 10} cy={eyeY + 3} r={13} fill={INK} />
              <circle cx={x + look * 8 + turn * 10 + 5} cy={eyeY - 4} r={4} fill="#fff" />
            </>
          )}
        </g>
      ))}
      {mood === 'cry' ? (
        <>
          <path d="M-78 18 q-18 52 4 78 q24 -28 8 -78 Z" fill="#8fc3e8" {...line} strokeWidth={6} />
          <path d="M78 18 q18 52 -4 78 q-24 -28 -8 -78 Z" fill="#8fc3e8" {...line} strokeWidth={6} />
        </>
      ) : null}
      {pacifier ? (
        <g transform="translate(0 58)">
          <ellipse rx={48} ry={31} fill="#f4a7b9" {...line} />
          <circle r={19} fill="#fff" {...line} strokeWidth={7} />
          <path d="M-28 28 q28 34 56 0" fill="none" stroke="#d9593f" strokeWidth={11} strokeLinecap="round" />
        </g>
      ) : mood === 'laugh' ? (
        <path d="M-48 42 Q0 112 48 42 Q0 66 -48 42 Z" fill={MOUTH} {...line} />
      ) : mood === 'happy' ? (
        <path d="M-40 46 Q0 96 40 46 Q0 64 -40 46 Z" fill={MOUTH} {...line} />
      ) : mood === 'cry' ? (
        <path d="M-38 82 Q0 38 38 82 Q0 62 -38 82 Z" fill={MOUTH} {...line} />
      ) : mood === 'surprised' ? (
        <ellipse cy={62} rx={22} ry={29} fill={MOUTH} {...line} />
      ) : mood === 'sleepy' ? (
        <ellipse cx={8} cy={62} rx={17} ry={12} fill={MOUTH} {...line} strokeWidth={7} />
      ) : (
        <path
          d={mood === 'sad' ? 'M-30 76 Q0 48 30 76' : mood === 'curious' ? 'M-12 62 q16 -12 34 0' : 'M-28 56 Q0 78 28 56'}
          fill="none"
          stroke={INK}
          strokeWidth={8}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

const Hair: React.FC<{style: KidsHair; colour: string; r: number}> = ({style, colour, r}) => {
  if (style === 'none') return null;
  if (style === 'tuft') {
    return (
      <g fill="none" stroke={colour} strokeWidth={17} strokeLinecap="round">
        <path d={`M-18 ${-r + 18} q-8 -58 38 -72`} />
        <path d={`M18 ${-r + 12} q28 -48 66 -38`} />
        <path d={`M-48 ${-r + 34} q-38 -34 -12 -70`} />
      </g>
    );
  }
  return (
    <>
      {style === 'girl' ? (
        <>
          <circle cx={-r - 8} cy={-42} r={48} fill={colour} {...line} />
          <circle cx={r + 8} cy={-42} r={48} fill={colour} {...line} />
          <circle cx={-r - 8} cy={-82} r={17} fill="#e2a13b" {...line} strokeWidth={6} />
          <circle cx={r + 8} cy={-82} r={17} fill="#e2a13b" {...line} strokeWidth={6} />
        </>
      ) : null}
      <path
        d={`M${-r - 4} 8 C${-r - 24} ${-r - 70} ${r + 24} ${-r - 70} ${r + 4} 8 C${r * 0.72} ${-r * 0.42} ${r * 0.36} ${-r * 0.5} 18 ${-r * 0.48} C-28 ${-r * 0.28} ${-r * 0.68} ${-r * 0.3} ${-r - 4} 8 Z`}
        fill={colour}
        {...line}
      />
      {style === 'boy' ? <path d={`M22 ${-r - 18} q42 -42 78 -18 q-42 8 -58 38`} fill={colour} {...line} /> : null}
    </>
  );
};

const Head: React.FC<{
  x?: number;
  y: number;
  r: number;
  skin: string;
  hair: KidsHair;
  hairColor: string;
  mood: KidsMood;
  blink: boolean;
  look?: number;
  pacifier?: boolean;
  turn?: number;
  tilt?: number;
}> = ({x = 0, y, r, skin, hair, hairColor, mood, blink, look, pacifier, turn = 0, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <circle cx={-r + 4} cy={18} r={30} fill={skin} {...line} />
    <circle cx={r - 4} cy={18} r={30} fill={skin} {...line} />
    <circle r={r} fill={skin} {...line} />
    <Hair style={hair} colour={hairColor} r={r} />
    <Face mood={mood} blink={blink} look={look} pacifier={pacifier} turn={turn} />
  </g>
);

const ToyBall: React.FC<{at: Pt; r?: number}> = ({at, r = 54}) => (
  <g transform={`translate(${at[0]} ${at[1]})`}>
    <circle r={r} fill="#e2a13b" {...line} />
    <path d={`M${-r} 0 Q0 ${-r * 0.72} ${r} 0 M0 ${-r} Q${r * 0.66} 0 0 ${r}`} fill="none" stroke="#d9593f" strokeWidth={11} strokeLinecap="round" />
  </g>
);

const HeldProp: React.FC<{hold: ToddlerHold | PreschoolHold; at: Pt}> = ({hold, at}) => {
  if (hold === 'cup') return <g transform={`translate(${at[0]} ${at[1]}) scale(0.42)`}><Cup /></g>;
  if (hold === 'spoon') return <g transform={`translate(${at[0] - 18} ${at[1] - 8}) scale(0.42)`}><Spoon /></g>;
  if (hold === 'toy') return <ToyBall at={at} />;
  if (hold === 'book') {
    return (
      <g transform={`translate(${at[0]} ${at[1]}) rotate(-4)`}>
        <path d="M0 -78 C-58 -104 -112 -96 -142 -76 V82 C-104 58 -48 56 0 84 C48 56 104 58 142 82 V-76 C112 -96 58 -104 0 -78 Z" fill="#fff" {...line} />
        <path d="M0 -78 V84" stroke={INK} strokeWidth={8} />
        <path d="M-112 -34 q42 -16 82 0 M-112 8 q42 -16 82 0 M30 -34 q42 -16 82 0 M30 8 q42 -16 82 0" fill="none" stroke="#3b7d84" strokeWidth={9} strokeLinecap="round" />
        <path d="M-142 -76 C-112 -96 -58 -104 0 -78 C58 -104 112 -96 142 -76 L142 -96 C104 -120 48 -118 0 -94 C-48 -118 -104 -120 -142 -96 Z" fill="#3b7d84" {...line} />
      </g>
    );
  }
  return null;
};

type ToddlerProps = Common & {pose?: ToddlerPose; hold?: ToddlerHold};

/**
 * Toddler, age 1 to 3. Origin is the floor under the feet or high-chair legs.
 * Standing height is about 540 px at scale 1. sit-highchair includes HighChair.
 */
export const Toddler: React.FC<ToddlerProps> = ({
  pose = 'stand',
  hold = 'none',
  mood = 'happy',
  hair = 'girl',
  skin = '#f2bd91',
  hairColor = '#3d2a33',
  outfit = '#e2a13b',
  bottom = '#3b7d84',
  shoe = '#f7f1e3',
  t = 0,
  facing = 1,
  blink,
  shadow = true,
}) => {
  const isBlink = blink ?? (t + 0.7) % 3.6 < 0.12;
  const swing = pose === 'waddle' ? Math.sin(t * 8) : 0;
  const bob = pose === 'waddle' ? -Math.abs(Math.cos(t * 8)) * 12 : Math.sin(t * 2.4) * 4;
  const seated = pose === 'sit-floor' || pose === 'sit-highchair' || pose === 'push-plate';
  const hipY = pose === 'sit-highchair' || pose === 'push-plate' ? -285 : pose === 'sit-floor' ? -118 : -190 + bob;
  const shoulderY = hipY - 118;
  const headY = shoulderY - 112;
  const tilt = pose === 'waddle' ? swing * 5 : pose === 'turn-head' ? -4 : 0;

  const legs: Pt[][] =
    pose === 'sit-floor'
      ? [
          [[-48, hipY], [-128, -72], [-196, -18]],
          [[48, hipY], [128, -72], [196, -18]],
        ]
      : pose === 'sit-highchair' || pose === 'push-plate'
        ? [
            [[-52, hipY], [-82, -178], [-76, -72]],
            [[52, hipY], [82, -178], [76, -72]],
          ]
        : [-1, 1].map((s) => {
            const step = swing * s;
            return [[s * 48, hipY], [s * 58 + step * 38, -96], [s * 62 + step * 72, -18 - Math.max(0, step) * 34]] as Pt[];
          });

  const arm = (s: 1 | -1): Pt[] => {
    const start: Pt = [s * 92, shoulderY + 34];
    if (hold === 'cup' || hold === 'toy') return [start, [s * 128, shoulderY + 104], [s * 52, shoulderY + 142]];
    if (hold === 'spoon' && s === 1) return [start, [150, shoulderY + 92], [176, shoulderY + 24]];
    if (pose === 'push-plate') return [start, [s * 150, shoulderY + 96], [s * 96, shoulderY + 132]];
    if (pose === 'hug') return [start, [s * 164, shoulderY + 78], [s * 18, shoulderY + 126]];
    if (pose === 'reach' && s === 1) return [start, [168, shoulderY - 38], [224, shoulderY - 118]];
    if (pose === 'waddle') return [start, [s * 158, shoulderY + 72 + swing * s * 18], [s * 178, shoulderY + 138 - swing * s * 28]];
    if (seated) return [start, [s * 142, shoulderY + 96], [s * 104, hipY + 24]];
    return [start, [s * 138, shoulderY + 104], [s * 126, shoulderY + 184]];
  };
  const backArm = arm(-1);
  const frontArm = arm(1);
  const propAt: Pt = hold === 'spoon' ? frontArm[2] : [0, shoulderY + 142];

  return (
    <g transform={`scale(${facing} 1)`}>
      <Shadow rx={pose === 'sit-floor' ? 225 : 168} show={shadow} />
      {pose === 'sit-highchair' || pose === 'push-plate' ? <g transform="translate(0 -270) scale(0.75)"><HighChair /></g> : null}
      {legs.map((points, i) => (
        <g key={i}>
          <Limb points={points} colour={i ? bottom : '#2f6b73'} width={54} />
          <Shoe at={[points[2][0], points[2][1] + (pose === 'sit-highchair' || pose === 'push-plate' ? 8 : 0)]} colour={shoe} flip={i === 0 && pose === 'sit-floor'} />
        </g>
      ))}
      <Limb points={backArm} colour={outfit} width={46} />
      <Hand at={backArm[2]} skin={skin} />
      <path
        d={`M-104 ${hipY + 42} Q-122 ${shoulderY + 8} -58 ${shoulderY - 18} H58 Q122 ${shoulderY + 8} 104 ${hipY + 42} Q52 ${hipY + 76} 0 ${hipY + 58} Q-52 ${hipY + 76} -104 ${hipY + 42} Z`}
        fill={outfit}
        {...line}
      />
      <path d={`M-74 ${hipY + 24} h148 q8 42 -22 62 l-38 -34 l-14 34 h-38 q-30 -20 -22 -62 Z`} fill={bottom} {...line} />
      <circle cx={0} cy={shoulderY + 58} r={24} fill="#fff" opacity={0.72} />
      <Head
        y={headY}
        r={142}
        skin={skin}
        hair={hair}
        hairColor={hairColor}
        mood={mood}
        blink={isBlink}
        look={pose === 'reach' || pose === 'push-plate' ? 1 : 0}
        turn={pose === 'turn-head' ? 1 : 0}
        tilt={tilt}
      />
      {pose === 'push-plate' ? (
        <g transform={`translate(118 ${shoulderY + 150}) scale(0.52)`}><Plate /></g>
      ) : null}
      <HeldProp hold={hold} at={propAt} />
      <Limb points={frontArm} colour={outfit} width={46} />
      <Hand at={frontArm[2]} skin={skin} />
      {pose === 'hug' || hold === 'cup' || hold === 'toy' ? <><Limb points={backArm} colour={outfit} width={46} /><Hand at={backArm[2]} skin={skin} /></> : null}
    </g>
  );
};

type BabyProps = Common & {pose?: BabyPose; pacifier?: boolean};

/**
 * Baby, age 0 to 12 months. Origin is the floor for lie, tummy, crawl, sit,
 * reach and highchair. held uses the dangling feet as the origin and has no
 * ground shadow by default. Sitting height is about 430 px at scale 1.
 */
export const Baby: React.FC<BabyProps> = ({
  pose = 'sit',
  mood = 'happy',
  hair = 'tuft',
  skin = '#f4c49c',
  hairColor = '#3d2a33',
  outfit = '#8fc3e8',
  bottom = '#f7f1e3',
  shoe = '#fff',
  t = 0,
  facing = 1,
  blink,
  shadow,
  pacifier = false,
}) => {
  const isBlink = blink ?? (t + 1.1) % 3.2 < 0.12;
  const kick = Math.sin(t * 7);
  const crawlSwing = Math.sin(t * 8);
  const showShadow = shadow ?? pose !== 'held';

  if (pose === 'lie' || pose === 'tummy' || pose === 'crawl') {
    const headX = pose === 'lie' ? -178 : -190;
    const headY = pose === 'lie' ? -118 : -205;
    const bodyY = pose === 'lie' ? -104 : -150;
    const frontArm: Pt[] =
      pose === 'lie'
        ? [[-58, bodyY + 42], [-104, -30], [-150, -18]]
        : [[-112, bodyY + 28], [-168, -72], [-188, -18]];
    const backArm: Pt[] =
      pose === 'crawl'
        ? [[-72, bodyY + 36], [-38, -74], [-8, -18]]
        : [[-70, bodyY + 36], [-112, -48], [-156, -24]];
    const legs: Pt[][] = [
      [[92, bodyY + 24], [168, bodyY + 54 + kick * 18], [238, -28 - Math.max(0, kick) * 28]],
      [[78, bodyY + 48], [150, -54 - kick * 16], [222, -18 - Math.max(0, -kick) * 24]],
    ];
    return (
      <g transform={`scale(${facing} 1)`}>
        <Shadow rx={285} show={showShadow} />
        {legs.map((points, i) => (
          <g key={i}>
            <Limb points={points} colour={skin} width={48} />
            <ellipse cx={points[2][0] + 18} cy={points[2][1]} rx={42} ry={25} fill={shoe} {...line} />
          </g>
        ))}
        <Limb points={backArm} colour={outfit} width={42} />
        <Hand at={backArm[2]} skin={skin} r={25} />
        <path
          d={`M-128 ${bodyY - 62} Q28 ${bodyY - 92} 126 ${bodyY - 28} Q164 ${bodyY + 42} 92 ${bodyY + 82} Q-42 ${bodyY + 96} -118 ${bodyY + 42} Q-158 ${bodyY - 18} -128 ${bodyY - 62} Z`}
          fill={outfit}
          {...line}
        />
        <path d={`M62 ${bodyY - 48} Q142 ${bodyY - 8} 118 ${bodyY + 66} Q66 ${bodyY + 88} 34 ${bodyY + 42} Z`} fill={bottom} {...line} />
        <Head x={headX} y={headY} r={132} skin={skin} hair={hair} hairColor={hairColor} mood={mood} blink={isBlink} pacifier={pacifier} tilt={pose === 'lie' ? -5 : 3} />
        <Limb points={frontArm} colour={outfit} width={42} />
        <Hand at={frontArm[2]} skin={skin} r={25} />
        {pose === 'crawl' ? <path d={`M-252 -18 q28 -22 56 0 M188 -18 q28 -22 56 0`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.35} /> : null}
      </g>
    );
  }

  const seated = pose === 'sit' || pose === 'reach' || pose === 'highchair';
  const hipY = pose === 'highchair' ? -252 : pose === 'held' ? -178 : -112;
  const shoulderY = hipY - 104;
  const headY = shoulderY - 104;
  const legs: Pt[][] =
    pose === 'held'
      ? [
          [[-46, hipY], [-92, -96 + kick * 14], [-76, -24]],
          [[46, hipY], [92, -96 - kick * 14], [76, -24]],
        ]
      : pose === 'highchair'
        ? [
            [[-48, hipY], [-76, -158], [-70, -62]],
            [[48, hipY], [76, -158], [70, -62]],
          ]
        : [
            [[-46, hipY], [-118, -62], [-178, -18]],
            [[46, hipY], [118, -62], [178, -18]],
          ];
  const arm = (s: 1 | -1): Pt[] => {
    const start: Pt = [s * 84, shoulderY + 30];
    if (pose === 'reach' && s === 1) return [start, [154, shoulderY - 34], [208, shoulderY - 112]];
    if (pose === 'held') return [start, [s * 146, shoulderY + 54], [s * 168, shoulderY + 126]];
    if (pose === 'highchair') return [start, [s * 132, shoulderY + 82], [s * 82, shoulderY + 126]];
    return [start, [s * 132, shoulderY + 88], [s * 150, hipY + 18]];
  };
  const backArm = arm(-1);
  const frontArm = arm(1);

  return (
    <g transform={`scale(${facing} 1)`}>
      <Shadow rx={pose === 'highchair' ? 165 : 205} show={showShadow} />
      {pose === 'highchair' ? <g transform="translate(0 -245) scale(0.68)"><HighChair /></g> : null}
      {legs.map((points, i) => (
        <g key={i}>
          <Limb points={points} colour={skin} width={50} />
          <ellipse cx={points[2][0] + (i ? 16 : -16)} cy={points[2][1]} rx={43} ry={26} fill={shoe} {...line} />
        </g>
      ))}
      <Limb points={backArm} colour={outfit} width={44} />
      <Hand at={backArm[2]} skin={skin} r={26} />
      <path
        d={`M-98 ${hipY + 38} Q-112 ${shoulderY + 4} -52 ${shoulderY - 16} H52 Q112 ${shoulderY + 4} 98 ${hipY + 38} Q48 ${hipY + 72} 0 ${hipY + 54} Q-48 ${hipY + 72} -98 ${hipY + 38} Z`}
        fill={outfit}
        {...line}
      />
      <path d={`M-70 ${hipY + 20} h140 q10 46 -28 64 q-42 18 -84 0 q-38 -18 -28 -64 Z`} fill={bottom} {...line} />
      <circle cx={0} cy={shoulderY + 52} r={22} fill="#fff" opacity={0.75} />
      <Head y={headY} r={136} skin={skin} hair={hair} hairColor={hairColor} mood={mood} blink={isBlink} pacifier={pacifier} look={pose === 'reach' ? 1 : 0} />
      {pose === 'reach' ? <ToyBall at={[258, shoulderY - 138]} r={46} /> : null}
      <Limb points={frontArm} colour={outfit} width={44} />
      <Hand at={frontArm[2]} skin={skin} r={26} />
    </g>
  );
};

type PreschoolProps = Common & {pose?: PreschoolPose; hold?: PreschoolHold};

/**
 * Preschool child, age 3 to 5. Origin is the floor under the shoes.
 * Standing height is about 650 px at scale 1. sit includes a simple stool.
 */
export const Preschool: React.FC<PreschoolProps> = ({
  pose = 'stand',
  hold = 'none',
  mood = 'happy',
  hair = 'boy',
  skin = '#e8ad80',
  hairColor = '#2b1f2e',
  outfit = '#7fb069',
  bottom = '#d9593f',
  shoe = '#f7f1e3',
  t = 0,
  facing = 1,
  blink,
  shadow = true,
}) => {
  const isBlink = blink ?? (t + 0.4) % 3.8 < 0.12;
  const speed = pose === 'run' ? 11 : 7.5;
  const swing = pose === 'walk' || pose === 'run' ? Math.sin(t * speed) : 0;
  const bob = pose === 'walk' || pose === 'run' ? -Math.abs(Math.cos(t * speed)) * (pose === 'run' ? 24 : 13) : Math.sin(t * 2.2) * 4;
  const hipY = pose === 'sit' ? -238 : -248 + bob;
  const shoulderY = hipY - 142;
  const headY = shoulderY - 124;
  const lean = pose === 'run' ? 7 : pose === 'turn' ? -4 : 0;

  const legs: Pt[][] =
    pose === 'sit'
      ? [
          [[-50, hipY], [-108, hipY + 10], [-112, -20]],
          [[50, hipY], [118, hipY + 10], [122, -20]],
        ]
      : [-1, 1].map((s) => {
          const step = swing * s;
          const stride = pose === 'run' ? 112 : 76;
          return [[s * 52, hipY], [s * 60 + step * stride * 0.55, -126], [s * 64 + step * stride, -18 - Math.max(0, step) * (pose === 'run' ? 58 : 36)]] as Pt[];
        });

  const arm = (s: 1 | -1): Pt[] => {
    const start: Pt = [s * 96, shoulderY + 38];
    if (hold === 'book') return [start, [s * 132, shoulderY + 116], [s * 72, shoulderY + 158]];
    if (hold === 'toy' && s === 1) return [start, [150, shoulderY + 104], [174, shoulderY + 154]];
    if (pose === 'point' && s === 1) return [start, [196, shoulderY + 28], [302, shoulderY - 18]];
    if (pose === 'run') return [start, [s * 142 - swing * s * 44, shoulderY + 104], [s * 104 - swing * s * 78, shoulderY + 66]];
    if (pose === 'walk') return [start, [s * 146, shoulderY + 112], [s * 132 - swing * s * 48, shoulderY + 198]];
    if (pose === 'sit') return [start, [s * 140, shoulderY + 112], [s * 96, hipY + 18]];
    return [start, [s * 144, shoulderY + 116], [s * 132, shoulderY + 208]];
  };
  const backArm = arm(-1);
  const frontArm = arm(1);
  const propAt: Pt = hold === 'book' ? [0, shoulderY + 158] : frontArm[2];

  return (
    <g transform={`scale(${facing} 1)`}>
      <Shadow rx={178} show={shadow} />
      {pose === 'sit' ? (
        <g>
          <Limb points={[[-142, -214], [-164, -8]]} colour="#a9764d" width={26} />
          <Limb points={[[142, -214], [164, -8]]} colour="#a9764d" width={26} />
          <rect x={-172} y={-244} width={344} height={42} rx={18} fill="#c9905f" {...line} />
        </g>
      ) : null}
      {legs.map((points, i) => (
        <g key={i}>
          <Limb points={points} colour={i ? bottom : '#b8432d'} width={58} />
          <Shoe at={points[2]} colour={shoe} />
        </g>
      ))}
      <Limb points={backArm} colour={outfit} width={48} />
      <Hand at={backArm[2]} skin={skin} r={28} />
      <g transform={`rotate(${lean} 0 ${hipY})`}>
        <path
          d={`M-108 ${hipY + 46} Q-126 ${shoulderY + 10} -60 ${shoulderY - 20} H60 Q126 ${shoulderY + 10} 108 ${hipY + 46} Q54 ${hipY + 82} 0 ${hipY + 62} Q-54 ${hipY + 82} -108 ${hipY + 46} Z`}
          fill={outfit}
          {...line}
        />
        <path d={`M-78 ${hipY + 26} h156 q8 44 -24 66 l-40 -36 l-14 36 h-42 q-32 -22 -24 -66 Z`} fill={bottom} {...line} />
        <path d={`M-42 ${shoulderY + 34} h84 l-10 72 h-64 Z`} fill="#fff" opacity={0.55} />
        <Head
          y={headY}
          r={138}
          skin={skin}
          hair={hair}
          hairColor={hairColor}
          mood={mood}
          blink={isBlink}
          look={pose === 'point' ? 1 : 0}
          turn={pose === 'turn' ? 1 : 0}
          tilt={pose === 'turn' ? -5 : 0}
        />
      </g>
      <HeldProp hold={hold} at={propAt} />
      <Limb points={frontArm} colour={outfit} width={48} />
      <Hand at={frontArm[2]} skin={skin} r={28} />
      {hold === 'book' ? <Hand at={backArm[2]} skin={skin} r={28} /> : null}
    </g>
  );
};
