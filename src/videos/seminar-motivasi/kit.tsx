import React from 'react';
import {AbsoluteFill, useVideoConfig, useCurrentFrame} from 'remotion';
import {Camera, type CameraKey} from '../../motion/Camera';
import {pop, prog, useT} from '../../motion/anim';
import {StudentKid, type Mood} from '../../characters/StudentKid';
import {theme} from '../../theme';

/** Notebook/risograph study-club palette: warm paper, ink, one vermilion accent. */
export const P = {
  paper: '#f2ecdc',
  cream: '#fff8ea',
  ink: '#2b2320',
  accent: '#d94a2b',
  accentDark: '#b23a20',
  teal: '#3b7d84',
  gold: '#e2a13b',
  mint: '#e2ece4',
  grey: '#8b8278',
  dark: '#241c19',
  darkLine: '#3a302b',
} as const;

export type Tone = 'paper' | 'cream' | 'mint' | 'dark';

const BG: Record<Tone, string> = {
  paper: P.paper,
  cream: P.cream,
  mint: P.mint,
  dark: P.dark,
};

/** Ruled notebook paper with a faint margin line and paper grain dots. */
export const PaperBG: React.FC<{tone?: Tone}> = ({tone = 'paper'}) => {
  const dark = tone === 'dark';
  const line = dark ? P.cream : P.ink;
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const x = (Math.sin(i * 127.1 + 14.3) * 43758.5453) % 1;
    const y = (Math.sin(i * 311.7 + 91.2) * 43758.5453) % 1;
    dots.push(
      <circle
        key={i}
        cx={Math.abs(x) * 1080}
        cy={Math.abs(y) * 1920}
        r={i % 5 === 0 ? 3 : 2}
        fill={line}
        opacity={0.055}
      />
    );
  }
  return (
    <AbsoluteFill style={{backgroundColor: BG[tone]}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 30}).map((_, i) => (
          <line
            key={i}
            x1={0}
            y1={70 + i * 64}
            x2={1080}
            y2={70 + i * 64}
            stroke={line}
            strokeWidth={2}
            opacity={dark ? 0.045 : 0.055}
          />
        ))}
        <line x1={76} y1={0} x2={76} y2={1920} stroke={P.accent} strokeWidth={3} opacity={dark ? 0.25 : 0.22} />
        {dots}
      </svg>
    </AbsoluteFill>
  );
};

/** Background + camera-moved SVG world, normal composition pixels. */
export const Stage: React.FC<{
  tone?: Tone;
  keys?: CameraKey[];
  children: React.ReactNode;
}> = ({tone = 'paper', keys, children}) => {
  const svg = (
    <svg width={1080} height={1920} style={{position: 'absolute', top: 0, left: 0, overflow: 'visible'}}>
      {children}
    </svg>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <PaperBG tone={tone} />
      {keys ? <Camera keys={keys}>{svg}</Camera> : svg}
    </AbsoluteFill>
  );
};

/** Big handwritten-poster headline, pops in at `at`. */
export const Headline: React.FC<{
  at?: number;
  y?: number;
  size?: number;
  color?: string;
  shadow?: string;
  rotate?: number;
  children: React.ReactNode;
}> = ({at = 0, y = 150, size = 86, color = P.ink, shadow = P.cream, rotate = -1, children}) => {
  const t = useT();
  const s = pop(t, at, 0.4);
  if (s <= 0) return null;
  const common = {
    x: 0,
    textAnchor: 'middle' as const,
    fontFamily: theme.fonts.sans,
    fontWeight: 900,
    fontSize: size,
    letterSpacing: '-0.03em',
  };
  return (
    <g transform={`translate(540 ${y}) rotate(${rotate}) scale(${0.72 + 0.28 * s})`}>
      <text {...common} y={size * 0.85 + 7} fill={shadow}>
        {children}
      </text>
      <text {...common} y={size * 0.85} fill={color}>
        {children}
      </text>
    </g>
  );
};

/** Pill / sticker label drawn in SVG. */
export const Tag: React.FC<{
  x: number;
  y: number;
  text: string;
  fill?: string;
  color?: string;
  scale?: number;
  rot?: number;
  size?: number;
  stroke?: string;
}> = ({x, y, text, fill = P.ink, color = P.cream, scale = 1, rot = 0, size = 34, stroke = P.ink}) => {
  const w = text.length * size * 0.64 + size * 1.5;
  const h = size * 1.85;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <rect x={-w / 2 + 5} y={-h / 2 + 6} width={w} height={h} rx={h / 2} fill={P.ink} opacity={0.35} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={6} />
      <text
        y={size * 0.36}
        textAnchor="middle"
        fontFamily={theme.fonts.sans}
        fontWeight={900}
        fontSize={size}
        fill={color}
      >
        {text}
      </text>
    </g>
  );
};

/** Seminar certificate — paper sheet with an orange door stamp. */
export const Cert: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  stamp?: boolean;
  dim?: boolean;
  label?: string;
  glow?: number;
}> = ({x = 0, y = 0, scale = 1, rot = 0, stamp = false, dim = false, label = 'SERTIFIKAT', glow = 0}) => {
  if (scale <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={dim ? 0.45 : 1}>
      {glow > 0 ? <rect x={-190} y={-140} width={380} height={280} rx={18} fill={P.gold} opacity={0.25 * glow} /> : null}
      <rect x={-172} y={-122} width={344} height={244} rx={10} fill={P.ink} opacity={0.22} />
      <rect x={-180} y={-134} width={344} height={244} rx={10} fill={P.cream} stroke={P.ink} strokeWidth={7} />
      <rect x={-152} y={-106} width={288} height={188} rx={4} fill="none" stroke={P.ink} strokeWidth={3} opacity={0.55} />
      <text
        y={-62}
        textAnchor="middle"
        fontFamily={theme.fonts.sans}
        fontWeight={900}
        fontSize={29}
        letterSpacing="0.06em"
        fill={P.ink}
      >
        {label}
      </text>
      <line x1={-108} y1={-30} x2={108} y2={-30} stroke={P.ink} strokeWidth={4} opacity={0.5} />
      <line x1={-88} y1={-2} x2={88} y2={-2} stroke={P.ink} strokeWidth={4} opacity={0.35} />
      <line x1={-66} y1={24} x2={66} y2={24} stroke={P.ink} strokeWidth={4} opacity={0.35} />
      {/* orange door stamp on the certificate */}
      <g transform="translate(0 72)">
        <rect x={-25} y={-32} width={50} height={64} rx={3} fill={P.accent} />
        <rect x={-15} y={-22} width={30} height={54} rx={2} fill={P.cream} />
        <circle cx={8} cy={4} r={3.5} fill={P.accent} />
      </g>
      {stamp ? (
        <g transform="translate(108 78) rotate(-12)">
          <circle r={42} fill={P.accent} stroke={P.ink} strokeWidth={5} />
          <path d="M-18 2 L-4 16 L20 -16" fill="none" stroke={P.cream} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

/** Main participant: StudentKid bust plus optional trousers/legs. Origin at neck base. */
export const Peserta: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  mood?: Mood;
  look?: number;
  blink?: boolean;
  wave?: number;
  legs?: boolean;
  stride?: number;
  flip?: boolean;
  rot?: number;
}> = ({x = 540, y = 960, scale = 0.72, mood = 'neutral', look = 0, blink, wave, legs = false, stride = 0, flip = false, rot = 0}) => {
  const legSwing = Math.sin(stride * Math.PI) * 24;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale * (flip ? -1 : 1)} ${scale})`}>
      {legs ? (
        <g>
          {/* shadow */}
          <ellipse cx={0} cy={640} rx={130} ry={18} fill={P.ink} opacity={0.14} />
          {/* back leg + front leg, swinging from the hip */}
          <g transform={`rotate(${-legSwing} -42 320)`}>
            <rect x={-75} y={300} width={66} height={302} rx={24} fill={P.teal} stroke={P.ink} strokeWidth={11} />
            <path d="M-80 594 q-8 34 6 42 h86 q18 -6 8 -44 Z" fill={P.ink} />
          </g>
          <g transform={`rotate(${legSwing} 42 320)`}>
            <rect x={9} y={300} width={66} height={302} rx={24} fill={P.teal} stroke={P.ink} strokeWidth={11} />
            <path d="M4 594 q-8 34 6 42 h86 q18 -6 8 -44 Z" fill={P.ink} />
          </g>
        </g>
      ) : null}
      <StudentKid mood={mood} look={look} blink={blink} wave={wave} />
    </g>
  );
};

/** Simple desk / counter with optional laptop and mug. */
export const Desk: React.FC<{x?: number; y?: number; w?: number; laptop?: boolean; mug?: boolean}> = ({
  x = 540,
  y = 1190,
  w = 760,
  laptop = true,
  mug = true,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={0} width={w} height={58} rx={10} fill={P.ink} />
    <rect x={-w / 2} y={58} width={w} height={22} rx={6} fill={P.accentDark} opacity={0.85} />
    <rect x={-w / 2 + 60} y={80} width={44} height={310} fill={P.ink} />
    <rect x={w / 2 - 104} y={80} width={44} height={310} fill={P.ink} />
    {mug ? (
      <g transform={`translate(${w / 2 - 150} -80)`}>
        <rect x={-34} y={0} width={68} height={78} rx={12} fill={P.cream} stroke={P.ink} strokeWidth={8} />
        <path d="M34 16 q38 4 0 44" fill="none" stroke={P.ink} strokeWidth={8} strokeLinecap="round" />
        <path d="M-12 -24 q10 -18 0 -34 M12 -24 q10 -18 0 -34" fill="none" stroke={P.grey} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      </g>
    ) : null}
    {laptop ? (
      <g transform="translate(-w / 2 + 190 -70)">
        <rect x={-160} y={0} width={320} height={210} rx={16} fill={P.ink} />
        <rect x={-140} y={18} width={280} height={170} rx={8} fill={P.teal} />
        <rect x={-118} y={44} width={130} height={12} rx={6} fill={P.cream} opacity={0.8} />
        <rect x={-118} y={72} width={190} height={12} rx={6} fill={P.cream} opacity={0.55} />
        <rect x={-118} y={100} width={100} height={12} rx={6} fill={P.gold} opacity={0.9} />
        <rect x={-188} y={206} width={376} height={22} rx={10} fill={P.ink} />
      </g>
    ) : null}
  </g>
);

/** Hand-drawn flame — used for "semangat membara". */
export const Flame: React.FC<{x?: number; y?: number; scale?: number; wobble?: number; dim?: number}> = ({
  x = 0,
  y = 0,
  scale = 1,
  wobble = 0,
  dim = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${wobble}) scale(${scale})`} opacity={dim}>
    <path d="M0 70 C-64 66 -84 8 -52 -44 C-42 -12 -28 -10 -24 -38 C-18 -92 6 -118 18 -154 C40 -102 78 -74 68 -10 C86 14 68 66 0 70 Z" fill={P.accent} stroke={P.ink} strokeWidth={8} strokeLinejoin="round" />
    <path d="M4 52 C-28 48 -34 14 -16 -14 C-10 2 -4 0 -2 -12 C2 -42 14 -54 18 -76 C32 -44 48 -30 40 -4 C48 18 34 50 4 52 Z" fill={P.gold} />
  </g>
);

export const Pin: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={20} fill={P.accent} stroke={P.ink} strokeWidth={6} />
    <circle cx={-6} cy={-6} r={6} fill={P.cream} opacity={0.8} />
  </g>
);

/** Big open/closed door. Origin at bottom-centre of frame. */
export const Door: React.FC<{x?: number; y?: number; scale?: number; open?: number; glow?: number}> = ({
  x = 540,
  y = 1320,
  scale = 1,
  open = 0,
  glow = 1,
}) => {
  const o = Math.max(0, Math.min(1, open));
  const leafEdge = 190 - 150 * o;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* warm light spilling out */}
      {o > 0.02 ? (
        <path
          d={`M -170 -50 L 170 -50 L ${210 + 250 * o} 260 L ${-210 - 250 * o} 260 Z`}
          fill={P.gold}
          opacity={0.35 * o * glow}
        />
      ) : null}
      {/* frame */}
      <rect x={-216} y={-690} width={432} height={690} rx={10} fill={P.ink} />
      {/* opening (lit room) */}
      <rect x={-178} y={-650} width={356} height={620} rx={6} fill={o > 0.05 ? P.gold : P.darkLine} />
      {o > 0.05 ? (
        <>
          <circle cx={0} cy={-210} r={120} fill={P.cream} opacity={0.85 * o} />
          <path d="M-150 0 Q-80 -170 0 -130 Q90 -190 150 0 Z" fill={P.accent} opacity={0.28 * o} />
          <path d="M-70 0 Q-30 -90 0 -70 Q40 -100 70 0 Z" fill={P.cream} opacity={0.55 * o} />
        </>
      ) : null}
      {/* door leaf, hinged on the left */}
      <polygon
        points={`-178,-650 ${-178 + leafEdge},${-650 - 30 * (1 - o)} ${-178 + leafEdge},${-30 + 40 * (1 - o)} -178,-30`}
        fill={P.accent}
        stroke={P.ink}
        strokeWidth={12}
        strokeLinejoin="round"
      />
      {o < 0.7 ? (
        <>
          <rect x={-132} y={-580} width={leafEdge - 78} height={200} rx={8} fill={P.accentDark} stroke={P.ink} strokeWidth={7} opacity={1 - o} />
          <rect x={-132} y={-330} width={leafEdge - 78} height={230} rx={8} fill={P.accentDark} stroke={P.ink} strokeWidth={7} opacity={1 - o} />
          <circle cx={-178 + leafEdge - 40} cy={-320} r={17} fill={P.gold} stroke={P.ink} strokeWidth={7} />
        </>
      ) : null}
      {/* threshold */}
      <rect x={-240} y={0} width={480} height={22} rx={6} fill={P.cream} stroke={P.ink} strokeWidth={8} />
    </g>
  );
};

/** Small hand-drawn check mark, can scale in. */
export const Check: React.FC<{x: number; y: number; scale?: number; color?: string; width?: number; progress?: number}> = ({
  x,
  y,
  scale = 1,
  color = P.accent,
  width = 14,
  progress = 1,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-26 2 L-6 24 L30 -24"
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={80}
        strokeDashoffset={80 * (1 - p)}
      />
    </g>
  );
};

/** Wavy underline drawn under a word. */
export const Underline: React.FC<{x: number; y: number; w: number; color?: string; progress?: number}> = ({
  x,
  y,
  w,
  color = P.accent,
  progress = 1,
}) => (
  <path
    d={`M${x - w / 2} ${y} q ${w / 8} -16 ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0`}
    fill="none"
    stroke={color}
    strokeWidth={12}
    strokeLinecap="round"
    strokeDasharray={w * 1.2}
    strokeDashoffset={w * 1.2 * (1 - Math.max(0, Math.min(1, progress)))}
  />
);

export const useLocalT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

export {prog, pop};
