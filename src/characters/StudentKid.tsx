import React from 'react';
import {darken, fillFor, type ShadeMode} from '../styles/gradient';

export const STUDENT = {
  line: '#2a1a12',
  skin: '#f2bd91',
  hair: '#3d2a33',
  shirt: '#d9593f',
  shirtShade: '#b8432d',
  mouth: '#8c2f45',
  cheek: '#e89279',
  clip: '#e2a13b',
  pants: '#3b5b8c',
  pantsShade: '#2e4770',
  shoe: '#f7f1e3',
  sole: '#2a1a12',
};

export type Mood = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sad' | 'cry';
export type StudentPose = 'stand' | 'walk' | 'sit' | 'eat' | 'turn';
export type StudentHold = 'none' | 'spoon' | 'book' | 'backpack';

type Props = {
  mood?: Mood;
  /** Where the eyes point, -1 (left) to 1 (right). */
  look?: number;
  blink?: boolean;
  /** Swing of the raised forearm in degrees, limited to -16..45 (try sin(frame) * 16). Omit to keep the arm down. */
  wave?: number;
  /** bust keeps the original close-up. full adds hips, legs, socks, shoes and a ground shadow. */
  body?: 'bust' | 'full';
  /** Full-body pose. sit and eat include a simple stool; eat raises a spoon hand. */
  pose?: StudentPose;
  /** Seconds. Drives walk swing and a small idle bob in full-body poses. */
  t?: number;
  /** -1 faces left, 1 faces right. */
  facing?: 1 | -1;
  /** Optional prop in the front hand, or a backpack behind the torso. */
  hold?: StudentHold;
  /** Gradient shading by default; 'flat' restores solid colour. */
  shade?: ShadeMode;
};

// Each mood changes brows AND mouth, so it reads at phone size.
const BROW: Record<Mood, [number, number, number]> = {
  // [left inner lift, right inner lift, both lift]
  neutral: [0, 0, 0],
  happy: [0, 0, 8],
  curious: [-4, 14, 4],
  surprised: [0, 0, 22],
  sad: [18, 18, 0],
  cry: [22, 22, 0],
};

const Mouth: React.FC<{mood: Mood; shade?: ShadeMode}> = ({mood, shade = 'gradient'}) => {
  const ink = {stroke: fillFor(STUDENT.line, {mode: shade}), strokeWidth: 8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (mood === 'happy') return <path d="M-38 -86 Q0 -36 38 -86 Z" fill={fillFor(STUDENT.mouth, {mode: shade})} {...ink} />;
  if (mood === 'surprised') return <ellipse cy={-70} rx={21} ry={27} fill={fillFor(STUDENT.mouth, {mode: shade})} {...ink} />;
  if (mood === 'curious') return <ellipse cx={8} cy={-72} rx={14} ry={12} fill={fillFor(STUDENT.mouth, {mode: shade})} {...ink} />;
  if (mood === 'cry') return <path d="M-34 -58 Q0 -96 34 -58 Q0 -78 -34 -58 Z" fill={fillFor(STUDENT.mouth, {mode: shade})} {...ink} />;
  return <path d={mood === 'sad' ? 'M-28 -62 Q0 -90 28 -62' : 'M-28 -78 Q0 -58 28 -78'} fill="none" {...ink} />;
};


type Pt = [number, number];
const limbPath = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

/** One complete leg: shorts thigh, skin shin, sock, shoe with a sole on the ground line. */
const Leg: React.FC<{hip: Pt; knee: Pt; ankle: Pt; back?: boolean; shade?: ShadeMode}> = ({hip, knee, ankle, back, shade = 'gradient'}) => {
  const ink = {stroke: fillFor(STUDENT.line, {mode: shade}), strokeWidth: 10, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const pants = back ? darken(STUDENT.pants, 'soft') : STUDENT.pants;
  const shoeX = ankle[0];
  const shoeY = ankle[1] + 18;
  return (
    <g>
      {/* shin first, so the shorts hem overlaps the knee cleanly */}
      <path d={limbPath([knee, ankle])} fill="none" stroke={fillFor(STUDENT.line, {mode: shade})} strokeWidth={62} strokeLinecap="round" />
      <path d={limbPath([knee, ankle])} fill="none" stroke={fillFor(STUDENT.skin, {mode: shade})} strokeWidth={44} strokeLinecap="round" />
      {/* sock */}
      <path d={limbPath([[ankle[0], ankle[1] - 34], ankle])} fill="none" stroke={fillFor('#fff', {mode: shade})} strokeWidth={46} strokeLinecap="round" />
      {/* thigh in shorts, with a hem band at the knee */}
      <path d={limbPath([hip, knee])} fill="none" stroke={fillFor(STUDENT.line, {mode: shade})} strokeWidth={92} strokeLinecap="round" />
      <path d={limbPath([hip, knee])} fill="none" stroke={fillFor(pants, {mode: shade})} strokeWidth={72} strokeLinecap="round" />
      <circle cx={knee[0]} cy={knee[1]} r={38} fill={fillFor(pants, {mode: shade})} {...ink} />
      {/* shoe: toe points forward, sole sits on y = ankle + 44 */}
      <path d={`M${shoeX - 42} ${shoeY + 24} q-6 -42 34 -46 l58 4 q42 4 44 28 q1 18 -24 20 l-96 4 q-18 0 -16 -10 Z`} fill={fillFor(STUDENT.shoe, {mode: shade})} {...ink} />
      <path d={`M${shoeX - 44} ${shoeY + 30} h138`} stroke={fillFor(STUDENT.sole, {mode: shade})} strokeWidth={13} strokeLinecap="round" />
      <path d={`M${shoeX - 8} ${shoeY - 12} l34 8 M${shoeX + 2} ${shoeY + 2} l34 6`} stroke={fillFor(STUDENT.shirt, {mode: shade})} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

const Stool: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <g>
    <path d="M-132 300 L-158 612 M132 300 L158 612" stroke={fillFor(STUDENT.line, {mode: shade})} strokeWidth={34} strokeLinecap="round" />
    <path d="M-132 300 L-158 612 M132 300 L158 612" stroke={fillFor('#a9764d', {mode: shade})} strokeWidth={18} strokeLinecap="round" />
    <rect x={-188} y={278} width={376} height={42} rx={20} fill={fillFor('#c9905f', {mode: shade})} stroke={fillFor(STUDENT.line, {mode: shade})} strokeWidth={10} />
  </g>
);

/** Student, origin at the base of the neck. Default is the original head-and-shoulders bust, origin at the base of the neck, about 700 px tall. body="full" extends to shoes at about y = 650. */
export const StudentKid: React.FC<Props> = ({mood = 'neutral', look = 0, blink, wave, body = 'bust', pose = 'stand', t = 0, facing = 1, hold = 'none', shade = 'gradient'}) => {
  const {line, skin, hair, shirt} = STUDENT;
  const ink = {stroke: fillFor(line, {mode: shade}), strokeWidth: 11, strokeLinejoin: 'round' as const};
  const [left, right, both] = BROW[mood];
  const sleeve = (d: string, back = false) => (
    <>
      <path d={d} fill="none" stroke={fillFor(line, {mode: shade})} strokeWidth={86} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={fillFor(back ? darken(shirt, 'soft') : shirt, {mode: shade})} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  const full = body === 'full';
  const sitting = full && (pose === 'sit' || pose === 'eat');
  const swing = pose === 'walk' ? Math.sin(t * 7) : 0;
  const bob = full ? (pose === 'walk' ? -Math.abs(Math.cos(t * 7)) * 12 : Math.sin(t * 2.2) * 3) : 0;
  const legPts = (side: -1 | 1): {hip: Pt; knee: Pt; ankle: Pt} => {
    if (sitting) return {hip: [side * 62, 282], knee: [side * 138, 442], ankle: [side * 130, 606]};
    const step = swing * side;
    return {
      hip: [side * 62, 282 + bob],
      knee: [side * 72 + step * 58, 458 + bob - Math.max(0, step) * 18],
      ankle: [side * 78 + step * 112, 606 - Math.max(0, step) * 42],
    };
  };
  const groundY = 650;
  return (
    <g transform={`scale(${facing * (pose === 'turn' ? -1 : 1)} 1)`}>
      {full ? <ellipse cx={0} cy={groundY} rx={178} ry={24} fill={fillFor('#00000030', {mode: shade})} /> : null}
      {sitting ? <Stool shade={shade} /> : null}
      {full ? <Leg {...legPts(-1)} back shade={shade} /> : null}
      {full ? <Leg {...legPts(1)} shade={shade} /> : null}
      {full && hold === 'backpack' ? (
        <g transform="translate(-178 92) rotate(-6)">
          <rect x={-72} y={0} width={144} height={218} rx={48} fill={fillFor('#3b7d84', {mode: shade})} {...ink} />
          <rect x={-48} y={92} width={96} height={82} rx={28} fill={fillFor('#e2a13b', {mode: shade})} {...ink} />
          <path d="M-38 4 q38 -44 76 0" fill="none" stroke={fillFor(line, {mode: shade})} strokeWidth={16} strokeLinecap="round" />
        </g>
      ) : null}
      <ellipse cx={150} cy={-215} rx={62} ry={105} transform="rotate(32 150 -215)" fill={fillFor(hair, {mode: shade, strength: 'soft'})} {...ink} />
      <ellipse cy={-175} rx={182} ry={190} fill={fillFor(hair, {mode: shade, strength: 'soft'})} {...ink} />
      {/* arms hang from the shoulders, behind the shirt; the right one lifts to wave */}
      {[-1, 1].map((side) =>
        side === 1 && wave !== undefined ? null : (
          <g key={side}>{sleeve(`M${side * 125} 95 Q${side * 212} 130 ${side * 215} 287`, side === -1)}<circle cx={side * 215} cy={300} r={38} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} /></g>
        ),
      )}
      <path d={full ? "M-190 292 Q-190 20 -60 -5 L60 -5 Q190 20 190 292 Z" : "M-190 330 Q-190 20 -60 -5 L60 -5 Q190 20 190 330 Z"} fill={fillFor(shirt, {mode: shade})} {...ink} />
      {full ? <path d="M-132 258 h264 l-10 42 h-244 Z" fill={fillFor(STUDENT.pants, {mode: shade})} {...ink} /> : null}
      <rect x={-36} y={-55} width={72} height={80} rx={30} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
      <path d="M-70 -8 Q0 70 70 -8" fill="none" stroke={fillFor(darken(shirt, 'soft'), {mode: shade})} strokeWidth={26} strokeLinecap="round" />
      {wave === undefined ? null : (
        <g>
          {sleeve('M140 105 L265 160')}
          {/* the forearm swings from the elbow, out beside the head */}
          <g transform={`translate(265 160) rotate(${Math.max(-16, Math.min(45, wave))})`}>
            {sleeve('M0 0 L50 -175')}
            <circle cx={55} cy={-205} r={44} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
          </g>
        </g>
      )}
      {full && (pose === 'eat' || hold === 'spoon') ? (
        <g>
          {sleeve('M138 118 Q238 190 252 292')}
          <circle cx={252} cy={300} r={38} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
          <path d="M252 292 L322 196" stroke={fillFor(line, {mode: shade})} strokeWidth={15} strokeLinecap="round" />
          <ellipse cx={338} cy={180} rx={34} ry={20} transform="rotate(-48 338 180)" fill={fillFor('#cdd3ee', {mode: shade})} {...ink} />
        </g>
      ) : null}
      {full && hold === 'book' ? (
        <g transform="translate(0 218)">
          <path d="M0 0 C-70 -34 -150 -30 -205 8 v150 c55 -38 135 -42 205 -8 C70 116 150 120 205 158 V8 C150 -30 70 -34 0 0 Z" fill={fillFor('#fff', {mode: shade})} {...ink} />
          <path d="M0 0 v150 M-160 42 q70 -24 128 4 M32 46 q62 -28 128 -4 M-160 92 q70 -24 128 4 M32 96 q62 -28 128 -4" fill="none" stroke={fillFor('#b9bfd8', {mode: shade})} strokeWidth={12} strokeLinecap="round" />
          <circle cx={-196} cy={132} r={36} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
          <circle cx={196} cy={132} r={36} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
        </g>
      ) : null}
      {[-145, 145].map((x) => <circle key={x} cx={x} cy={-150} r={28} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />)}
      <ellipse cy={-160} rx={145} ry={150} fill={fillFor(skin, {mode: shade, strength: 'soft', kind: 'radial'})} {...ink} />
      <path d="M-152 -150 C-175 -380 175 -380 152 -150 C130 -225 105 -255 75 -270 C30 -242 -70 -232 -138 -225 Z" fill={fillFor(hair, {mode: shade, strength: 'soft'})} {...ink} />
      <rect x={60} y={-305} width={62} height={24} rx={12} fill={fillFor(STUDENT.clip, {mode: shade})} stroke={fillFor(line, {mode: shade})} strokeWidth={7} />
      {[-58, 58].map((x, i) => {
        const inner = i === 0 ? left : right;
        return (
          <g key={x}>
            {blink ? (
              <path d={`M${x - 26} -150 q26 18 52 0`} fill="none" stroke={fillFor(line, {mode: shade})} strokeWidth={9} strokeLinecap="round" />
            ) : (
              <>
                <ellipse cx={x} cy={-150} rx={27} ry={33} fill={fillFor('#fff', {mode: shade})} stroke={fillFor(line, {mode: shade})} strokeWidth={6} />
                <ellipse cx={x + look * 9} cy={-147} rx={17} ry={22} fill={fillFor(line, {mode: shade})} />
                <circle cx={x + look * 9 + 7} cy={-156} r={7} fill={fillFor('#fff', {mode: shade})} />
              </>
            )}
            <path
              d={`M${x - 26} ${-202 - both - (i === 1 ? inner : 0)} L${x + 26} ${-202 - both - (i === 0 ? inner : 0)}`}
              stroke={fillFor(line, {mode: shade})}
              strokeWidth={11}
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {[-94, 94].map((x) => <ellipse key={x} cx={x} cy={-100} rx={23} ry={13} fill={fillFor(STUDENT.cheek, {mode: shade})} />)}
      {mood === 'cry' ? [-92, 92].map((x) => <path key={x} d={`M${x} -118 q-22 52 0 78 q22 -26 0 -78`} fill={fillFor('#8fc3e8', {mode: shade})} stroke={fillFor(line, {mode: shade})} strokeWidth={6} />) : null}
      <Mouth mood={mood} shade={shade} />
    </g>
  );
};
