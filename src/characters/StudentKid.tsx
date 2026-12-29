import React from 'react';

export const STUDENT = {
  line: '#2a1a12',
  skin: '#f2bd91',
  hair: '#3d2a33',
  shirt: '#d9593f',
  shirtShade: '#b8432d',
  mouth: '#8c2f45',
  cheek: '#e89279',
  clip: '#e2a13b',
};

export type Mood = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sad';

type Props = {
  mood?: Mood;
  /** Where the eyes point, -1 (left) to 1 (right). */
  look?: number;
  blink?: boolean;
  /** Swing of the raised forearm in degrees, limited to -16..45 (try sin(frame) * 16). Omit to keep the arm down. */
  wave?: number;
};

// Each mood changes brows AND mouth, so it reads at phone size.
const BROW: Record<Mood, [number, number, number]> = {
  // [left inner lift, right inner lift, both lift]
  neutral: [0, 0, 0],
  happy: [0, 0, 8],
  curious: [-4, 14, 4],
  surprised: [0, 0, 22],
  sad: [18, 18, 0],
};

const Mouth: React.FC<{mood: Mood}> = ({mood}) => {
  const ink = {stroke: STUDENT.line, strokeWidth: 8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (mood === 'happy') return <path d="M-38 -86 Q0 -36 38 -86 Z" fill={STUDENT.mouth} {...ink} />;
  if (mood === 'surprised') return <ellipse cy={-70} rx={21} ry={27} fill={STUDENT.mouth} {...ink} />;
  if (mood === 'curious') return <ellipse cx={8} cy={-72} rx={14} ry={12} fill={STUDENT.mouth} {...ink} />;
  return <path d={mood === 'sad' ? 'M-28 -62 Q0 -90 28 -62' : 'M-28 -78 Q0 -58 28 -78'} fill="none" {...ink} />;
};

/** Head-and-shoulders student, origin at the base of the neck, about 700 px tall. */
export const StudentKid: React.FC<Props> = ({mood = 'neutral', look = 0, blink, wave}) => {
  const {line, skin, hair, shirt, shirtShade} = STUDENT;
  const ink = {stroke: line, strokeWidth: 11, strokeLinejoin: 'round' as const};
  const [left, right, both] = BROW[mood];
  const sleeve = (d: string) => (
    <>
      <path d={d} fill="none" stroke={line} strokeWidth={86} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={shirt} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  return (
    <g>
      <ellipse cx={150} cy={-215} rx={62} ry={105} transform="rotate(32 150 -215)" fill={hair} {...ink} />
      <ellipse cy={-175} rx={182} ry={190} fill={hair} {...ink} />
      {/* arms hang from the shoulders, behind the shirt; the right one lifts to wave */}
      {[-1, 1].map((side) =>
        side === 1 && wave !== undefined ? null : (
          <g key={side}>{sleeve(`M${side * 125} 95 Q${side * 212} 130 ${side * 215} 287`)}</g>
        ),
      )}
      <path d="M-190 330 Q-190 20 -60 -5 L60 -5 Q190 20 190 330 Z" fill={shirt} {...ink} />
      <rect x={-36} y={-55} width={72} height={80} rx={30} fill={skin} {...ink} />
      <path d="M-70 -8 Q0 70 70 -8" fill="none" stroke={shirtShade} strokeWidth={26} strokeLinecap="round" />
      {wave === undefined ? null : (
        <g>
          {sleeve('M140 105 L265 160')}
          {/* the forearm swings from the elbow, out beside the head */}
          <g transform={`translate(265 160) rotate(${Math.max(-16, Math.min(45, wave))})`}>
            {sleeve('M0 0 L50 -175')}
            <circle cx={55} cy={-205} r={44} fill={skin} {...ink} />
          </g>
        </g>
      )}
      {[-145, 145].map((x) => <circle key={x} cx={x} cy={-150} r={28} fill={skin} {...ink} />)}
      <ellipse cy={-160} rx={145} ry={150} fill={skin} {...ink} />
      <path d="M-152 -150 C-175 -380 175 -380 152 -150 C130 -225 105 -255 75 -270 C30 -242 -70 -232 -138 -225 Z" fill={hair} {...ink} />
      <rect x={60} y={-305} width={62} height={24} rx={12} fill={STUDENT.clip} stroke={line} strokeWidth={7} />
      {[-58, 58].map((x, i) => {
        const inner = i === 0 ? left : right;
        return (
          <g key={x}>
            {blink ? (
              <path d={`M${x - 26} -150 q26 18 52 0`} fill="none" stroke={line} strokeWidth={9} strokeLinecap="round" />
            ) : (
              <>
                <ellipse cx={x} cy={-150} rx={27} ry={33} fill="#fff" stroke={line} strokeWidth={6} />
                <ellipse cx={x + look * 9} cy={-147} rx={17} ry={22} fill={line} />
                <circle cx={x + look * 9 + 7} cy={-156} r={7} fill="#fff" />
              </>
            )}
            <path
              d={`M${x - 26} ${-202 - both - (i === 1 ? inner : 0)} L${x + 26} ${-202 - both - (i === 0 ? inner : 0)}`}
              stroke={line}
              strokeWidth={11}
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {[-94, 94].map((x) => <ellipse key={x} cx={x} cy={-100} rx={23} ry={13} fill={STUDENT.cheek} />)}
      <Mouth mood={mood} />
    </g>
  );
};
