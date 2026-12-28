import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import Starfish from '../components/brand/Starfish';
import {findPhrase} from '../lib/kinetic-gen';
import {theme} from '../theme';
import narrationJson from '../../public/narration/bintanglaut/narration.json';

const narration = narrationJson as Narration;
const FPS = 30;
const SAND = '#f5e6c8';
const INK = '#2a1a12';
const CREAM = '#fff4de';
const CORAL = '#ff5d5d';
const CORAL_DARK = '#d94848';
const GOLD = '#ffd23f';
const SEA = '#0d4a52';
const NIGHT = '#1d2f3a';
const BROWN = '#2a1a12';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Start (s) of a spoken phrase. Throws, so a script edit can't silently desync the picture. */
const at = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) throw new Error(`bintang-laut: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

const T = {
  answer: at('Bintang laut'),
  china: at('Di China'),
  fried: at('digoreng'),
  gonad: at('Yang dimakan'),
  uni: at('seperti uni'),
  taste: at('Rasanya asin'),
  boil: at('Dan sebelum'),
  salt: at('air garam'),
  caution: at('Tapi hati-hati'),
  species: at('Ada spesies'),
  cooked: at('cuma bisa dimakan'),
  beach: at('kalau nemu'),
};

export const BINTANG_FRAMES = Math.ceil((narration.duration + 1) * FPS);

const PALETTE: {fill: string; shade: string}[] = [
  {fill: '#ff5d5d', shade: '#d94848'},
  {fill: '#ff9d4d', shade: '#e07a2e'},
  {fill: '#ffd23f', shade: '#e0aa10'},
  {fill: '#8ecf6b', shade: '#68a84b'},
  {fill: '#4db8ff', shade: '#2e8cc9'},
];

/** Standardised beat title: pops in with spring, hard-cuts out at `to` (seconds). */
const Title: React.FC<{from: number; to: number; children: React.ReactNode; size?: number; color?: string; top?: number; shadow?: string}> = ({
  from, to, children, size = 96, color = INK, top = 170, shadow = CREAM,
}) => {
  const frame = useCurrentFrame();
  if (frame < from * FPS || frame >= to * FPS) return null;
  const s = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 11, stiffness: 180}});
  return (
    <div style={{position: 'absolute', top, left: 60, right: 60, textAlign: 'center', fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: size, lineHeight: 1.05, color, textShadow: `0 8px 0 ${shadow}`, transform: `scale(${0.7 + 0.3 * s})`}}>
      {children}
    </div>
  );
};

/** Sand floor strip for the sand beats. */
const SandFloor: React.FC = () => (
  <g>
    <rect y={1500} width={1080} height={420} fill="#e9cf9a" />
    <rect y={1500} width={1080} height={16} fill="#d8b878" />
    {Array.from({length: 12}).map((_, i) => (
      <circle key={i} cx={((i * 197) % 1000) + 40} cy={1560 + ((i * 113) % 300)} r={6 + (i % 3) * 4} fill="#c9a86a" opacity={0.6} />
    ))}
  </g>
);

/** Sea strip, waves and footprints for the closing beach beat. */
const BeachFloor: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect y={0} width={1080} height={470} fill="#0f5b66" />
    {[0, 1].map((k) => (
      <path key={k} d={`M 0 ${430 + k * 26} ${Array.from({length: 9}).map((_, i) => `q 64 ${i % 2 ? 26 : -26} 128 0`).join(' ')} V 600 H 0 Z`} fill={k === 0 ? '#2b8a99' : SAND} />
    ))}
    {Array.from({length: 5}).map((_, i) => (
      <ellipse key={i} cx={110 + i * 60} cy={1480 + (i % 2) * 40} rx={16} ry={10} fill="#d8b878" transform={`rotate(${i % 2 ? 20 : -20} ${110 + i * 60} ${1480 + (i % 2) * 40})`} />
    ))}
    <Bubble x={140} t={t} seed={6} r={12} />
    <Bubble x={940} t={t} seed={9} r={9} />
  </g>
);

/** 10-point star polygon for the little street-food stars. */
const starPoints = (radius: number) =>
  Array.from({length: 10}, (_, j) => {
    const a = -Math.PI / 2 + (j * Math.PI) / 5;
    const rr = j % 2 === 0 ? radius : radius * 0.46;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  }).join(' ');

/** Skewer sticks in a moment after the China beat opens. */
const hasSkewer = (t: number) => t >= T.china + 0.25;

/** A rising bubble for the underwater / pot scenes. */
const Bubble: React.FC<{x: number; t: number; seed: number; r?: number}> = ({x, t, seed, r = 14}) => {
  const y = 1920 - ((((t * 90 + seed * 331) % 2200) + 2200) % 2200) + 100;
  return <circle cx={x} cy={y} r={r + (seed % 3) * 6} fill={CREAM} opacity={0.18} stroke={CREAM} strokeWidth={3} strokeOpacity={0.3} />;
};

/** Background colour per beat — hard cut, no crossfade. */
const bgFor = (t: number): string => {
  if (t < T.china) return SAND;
  if (t < T.gonad) return NIGHT;
  if (t < T.taste) return SAND;
  if (t < T.boil) return SEA;
  if (t < T.caution) return '#22313b';
  if (t < T.beach) return SAND;
  return SAND;
};

/**
 * One sea urchin (bulu babi) — the starfish's edible "uni" cousin.
 * Purple spines, 5 gold gonad pouches, centre at (0,0).
 */
const SeaUrchin: React.FC<{r?: number}> = ({r = 78}) => (
  <g>
    {Array.from({length: 16}).map((_, i) => {
      const a = (i * Math.PI) / 8;
      return <line key={i} x1={Math.cos(a) * r * 0.78} y1={Math.sin(a) * r * 0.78} x2={Math.cos(a) * r * 1.62} y2={Math.sin(a) * r * 1.62} stroke="#4a2a6e" strokeWidth={12} strokeLinecap="round" />;
    })}
    <circle r={r} fill="#7b4a9e" stroke={INK} strokeWidth={9} />
    {[0, 1, 2, 3, 4].map((i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return <ellipse key={i} cx={Math.cos(a) * r * 0.52} cy={Math.sin(a) * r * 0.52} rx={r * 0.28} ry={r * 0.2} fill={GOLD} stroke={INK} strokeWidth={4} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * r * 0.52} ${Math.sin(a) * r * 0.52})`} />;
    })}
  </g>
);

/** One skull warning badge (used in the caution beat). */
const Skull: React.FC<{scale?: number}> = ({scale = 1}) => (
  <g transform={`scale(${scale})`}>
    <circle r={70} fill={CREAM} stroke={INK} strokeWidth={9} />
    <circle cx={-24} cy={-10} r={13} fill={INK} />
    <circle cx={24} cy={-10} r={13} fill={INK} />
    <path d="M-34 26 q34 -20 68 0" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M-26 46 v 14 M0 46 v 16 M26 46 v 14" stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const BintangLaut: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing});
  const bounce = (a: number) => spring({frame: frame - a * fps, fps, config: {damping: 9, stiffness: 140}});
  const inBeat = (from: number, to: number) => t >= from && t < to;
  const bob = Math.sin(t * 3) * 14;
  const blink = frame % 70 < 4;

  // hook
  const rise = bounce(T.answer);
  // china street
  const skewers = p(T.china, T.china + 0.7);
  // gonad diagram
  const pods = p(T.gonad, T.gonad + 1.2);
  const urchinIn = p(T.uni, T.uni + 0.7);
  // taste
  const taste = p(T.taste, T.taste + 0.9);
  // boil
  const boil = p(T.boil, T.boil + 0.9);
  // caution
  const warn = p(T.caution, T.caution + 0.8);
  const cookedBadge = bounce(T.cooked);
  // beach
  const beachIn = p(T.beach, T.beach + 0.8);
  const crossOut = p(T.beach + 0.9, T.beach + 1.4);

  const podAngle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  const dark = t >= T.china && t < T.gonad ? NIGHT : t >= T.boil && t < T.caution ? '#22313b' : t >= T.taste && t < T.boil ? SEA : null;
  const titleColor = dark ? CREAM : INK;
  const titleShadow = dark ? '0 8px 0 rgba(0,0,0,0.35)' : CREAM;

  return (
    <AbsoluteFill style={{backgroundColor: bgFor(t)}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* beat backgrounds (hard cut), drawn first so scene art sits on top */}
        {t < T.china ? <rect width={1080} height={1920} fill={SAND} /> : null}
        {inBeat(T.china, T.gonad) ? <rect width={1080} height={1920} fill={NIGHT} /> : null}
        {inBeat(T.gonad, T.taste) ? <rect width={1080} height={1920} fill={SAND} /> : null}
        {inBeat(T.taste, T.boil) ? <rect width={1080} height={1920} fill={SEA} /> : null}
        {inBeat(T.boil, T.caution) ? <rect width={1080} height={1920} fill="#22313b" /> : null}
        {inBeat(T.caution, T.beach) ? <rect width={1080} height={1920} fill={SAND} /> : null}
        {inBeat(T.beach, 99) ? <rect width={1080} height={1920} fill={SAND} /> : null}
        {/* sand floor, only in the sand beats */}
        {t < T.china ? <SandFloor /> : null}
        {inBeat(T.beach, 99) ? <BeachFloor t={t} /> : null}
        {/* ---------- BEAT 1: hook — star rises from the sand ---------- */}
        {inBeat(0, T.china) ? (
          <g>
            <g transform={`translate(540 ${interpolate(rise, [0, 1], [1720, 900]) + bob * 0.4}) rotate(${Math.sin(t * 1.6) * 5}) scale(${1.15 + 0.03 * Math.sin(t * 2)})`}>
              <Starfish r={240} blink={blink} />
            </g>
            {/* radial rays behind the star */}
            {Array.from({length: 12}).map((_, i) => {
              const a = (i * Math.PI) / 6 + t * 0.15;
              return (
                <line key={i} x1={540 + Math.cos(a) * 380} y1={900 + Math.sin(a) * 380} x2={540 + Math.cos(a) * 450} y2={900 + Math.sin(a) * 450} stroke={CORAL} strokeWidth={10} strokeLinecap="round" opacity={0.45} />
              );
            })}
            <Bubble x={160} t={t} seed={3} r={12} />
            <Bubble x={920} t={t} seed={7} r={9} />
          </g>
        ) : null}

        {/* ---------- BEAT 2: China street food ---------- */}
        {inBeat(T.china, T.gonad) ? (
          <g>
            {/* string lights */}
            <path d={`M0 190 Q 540 ${150 + Math.sin(t * 1.5) * 8} 1080 190`} fill="none" stroke={INK} strokeWidth={7} />
            {Array.from({length: 7}).map((_, i) => (
              <circle key={i} cx={90 + i * 150} cy={210 + Math.sin(i * 2.1) * 34} r={22} fill={i % 2 ? GOLD : CORAL} opacity={0.9} />
            ))}
            {/* hero star on a skewer */}
            <g transform={`translate(540 ${1180}) rotate(${Math.sin(t * 2) * 3}) scale(${1.12})`}>
              <rect x={-12} y={hasSkewer(t) ? 150 : 340} width={24} height={260} rx={12} fill="#b98a5a" stroke={INK} strokeWidth={6} />
              <Starfish r={230} blink={blink} />
            </g>
            {/* side skewers sliding in */}
            {[0, 1].map((i) => (
              <g key={i} transform={`translate(${i === 0 ? 215 : 865} ${1440 - i * 20}) rotate(${i === 0 ? -12 : 12}) scale(${skewers * 0.85})`} opacity={skewers}>
                <rect x={-9} y={0} width={18} height={190} rx={9} fill="#b98a5a" stroke={INK} strokeWidth={5} />
                {[0, 1].map((k) => (
                  <polygon key={k} points={starPoints(66)} fill={PALETTE[(i + k) % PALETTE.length].fill} stroke={PALETTE[(i + k) % PALETTE.length].shade} strokeWidth={7} strokeLinejoin="round" transform={`translate(0 ${-88 + k * 150})`} />
                ))}
              </g>
            ))}
            {/* oil sizzle */}
            {Array.from({length: 10}).map((_, i) => (
              <circle key={i} cx={540 + Math.sin(i * 2.4 + t * 6) * (150 + i * 16)} cy={1330 + ((i * 97 + t * 60) % 90)} r={6 + (i % 3) * 3} fill={GOLD} opacity={0.75} />
            ))}
            <Bubble x={120} t={t} seed={2} r={10} />
            <Bubble x={960} t={t} seed={5} r={8} />
          </g>
        ) : null}

        {/* ---------- BEAT 3: the gonad cutaway ---------- */}
        {inBeat(T.gonad, T.taste) ? (
          <g>
            {/* anatomical diagram: star outline + 5 gold gonad pods */}
            <g transform={`translate(400 880) scale(${1 + 0.03 * Math.sin(t * 2)})`}>
              <Starfish r={300} fill="none" shade={CORAL} outline blink={false} worried={false} />
              {Array.from({length: 5}).map((_, i) => {
                const a = podAngle(i);
                const pr = 300 * 0.62;
                return (
                  <g key={i} transform={`translate(${Math.cos(a) * pr} ${Math.sin(a) * pr}) scale(${bounce(T.gonad + i * 0.25)})`} opacity={pods}>
                    <g transform={`rotate(${(a * 180) / Math.PI + 90})`}>
                      <ellipse rx={66} ry={46} fill={GOLD} stroke={INK} strokeWidth={8} />
                      <ellipse rx={42} ry={27} fill="#ffe9a8" stroke={INK} strokeWidth={5} />
                    </g>
                  </g>
                );
              })}
            </g>
            {/* sea urchin comparison slides in on the right */}
            <g transform={`translate(${interpolate(urchinIn, [0, 1], [1250, 870])} 1080)`} opacity={urchinIn}>
              <SeaUrchin />
              <text y={210} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={48} fill={INK}>
                UNI
              </text>
              <text y={262} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={32} fill={INK} opacity={0.75}>
                bulu babi
              </text>
            </g>
            {/* "gonad" tag */}
            <g transform="translate(400 1245)" opacity={pods}>
              <rect x={-140} y={-34} width={280} height={68} rx={34} fill={INK} />
              <text y={12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={40} fill={GOLD}>
                GONADNYA
              </text>
            </g>
          </g>
        ) : null}

        {/* ---------- BEAT 4: taste — creamy drop + briny wave ---------- */}
        {inBeat(T.taste, T.boil) ? (
          <g>
            {/* waves */}
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${-120 + k * 60} ${1370 + k * 54} ${Array.from({length: 8}).map((_, i) => `q 70 ${i % 2 ? 36 : -36} 140 0`).join(' ')} v 600 h -1400 Z`} fill={k === 0 ? '#0f5b66' : k === 1 ? '#0b4c56' : '#083f48'} opacity={0.9} />
            ))}
            <g transform={`translate(540 ${interpolate(taste, [0, 1], [520, 880])})`}>
              {/* gold cream drop */}
              <g transform={`scale(${0.8 + 0.2 * bounce(T.taste + 0.4)})`}>
                <path d="M0 -210 C 120 -60, 170 10, 170 80 A 170 150 0 1 1 -170 80 C -170 10, -120 -60, 0 -210 Z" fill={GOLD} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
                <ellipse cx={-52} cy={46} rx={44} ry={34} fill="#fff" opacity={0.85} />
              </g>
            </g>
            {/* taste labels spring in one after another */}
            <g fontFamily={theme.fonts.sans} fontWeight={900} transform="translate(0 520)">
              {['ASIN', 'KRIMI', 'MIRIP UNI'].map((label, i) => {
                const s = spring({frame: frame - (T.taste + 0.3 + i * 0.45) * FPS, fps: FPS, config: {damping: 10, stiffness: 170}});
                return (
                  <g key={label} transform={`translate(${[180, 540, 900][i]} 0) scale(${s})`}>
                    <rect x={-140} y={-42} width={280} height={84} rx={42} fill={i === 2 ? CORAL : CREAM} stroke={INK} strokeWidth={8} />
                    <text y={17} textAnchor="middle" fontSize={40} fill={i === 2 ? CREAM : INK}>{label}</text>
                  </g>
                );
              })}
            </g>
            <Bubble x={150} t={t} seed={4} r={12} />
            <Bubble x={930} t={t} seed={8} r={10} />
          </g>
        ) : null}

        {/* ---------- BEAT 5: boil in salted water ---------- */}
        {inBeat(T.boil, T.caution) ? (
          <g transform={`translate(540 ${1150})`}>
            {/* pot */}
            <g opacity={boil}>
              <rect x={-330} y={-210} width={660} height={470} rx={40} fill="#5a6b78" stroke={INK} strokeWidth={12} />
              <rect x={-362} y={-250} width={724} height={62} rx={28} fill="#7c8d9a" stroke={INK} strokeWidth={10} />
              <rect x={-300} y={-140} width={600} height={370} rx={26} fill="#3f9bb0" opacity={0.92} />
              <g transform={`translate(0 50) rotate(${Math.sin(t * 1.5) * 6}) scale(0.78)`}>
                <Starfish r={190} fill="#ff8a5d" shade="#d9602f" blink={blink} worried />
              </g>
              {/* bubbles */}
              {Array.from({length: 12}).map((_, i) => {
                const by = -110 - ((t * 130 + i * 53) % 230);
                return <circle key={i} cx={-250 + ((i * 97) % 500)} cy={by} r={8 + (i % 3) * 5} fill="#dff3f7" opacity={0.85} />;
              })}
              {/* steam */}
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M${-120 + i * 120} -280 q ${i % 2 ? 28 : -28} -54 0 -108 q ${i % 2 ? -28 : 28} -44 0 -88`} fill="none" stroke="#cfd8dd" strokeWidth={14} strokeLinecap="round" opacity={0.7} transform={`translate(${Math.sin(t * 2 + i) * 12} ${Math.cos(t * 2 + i) * 10})`} />
              ))}
              {/* flame */}
              <g transform={`translate(0 330) scale(1 ${1 + 0.08 * Math.sin(t * 10)})`}>
                <path d="M-76 62 q 76 -120 152 0 q -34 -34 -76 -20 q -42 -14 -76 20 Z" fill="#ff9d4d" stroke={INK} strokeWidth={7} />
                <path d="M-40 62 q 40 -64 80 0 Z" fill={GOLD} />
              </g>
            </g>
          </g>
        ) : null}

        {/* ---------- BEAT 6: caution — not all are edible; some toxic ---------- */}
        {inBeat(T.caution, T.beach) ? (
          <g>
            {/* hazard stripes */}
            <g opacity={0.5}>
              {Array.from({length: 14}).map((_, i) => (
                <rect key={i} x={i * 90 - 60} y={0} width={45} height={26} fill={CORAL} transform={`skewX(${-30})`} />
              ))}
              {Array.from({length: 14}).map((_, i) => (
                <rect key={i} x={i * 90 - 60} y={1894} width={45} height={26} fill={CORAL} transform={`skewX(${-30})`} />
              ))}
            </g>
            {/* three stars: two safe (green check), one toxic purple with a skull */}
            <g transform="translate(540 820)">
              {[0, 1, 2].map((k) => {
                const toxic = k === 1;
                const s = spring({frame: frame - (T.caution + Math.abs(k - 1) * 0.22) * FPS, fps: FPS, config: {damping: 9, stiffness: 150}});
                const c = PALETTE[k === 0 ? 3 : 1];
                return (
                  <g key={k} transform={`translate(${(k - 1) * 330} ${toxic ? -30 : 20 * (k === 0 ? -1 : 1)}) scale(${s})`}>
                    <Starfish r={150} fill={toxic ? '#8f5bd6' : c.fill} shade={toxic ? '#65379c' : c.shade} worried={toxic} blink={blink} />
                    {toxic ? (
                      <g transform={`translate(0 -205) scale(${bounce(T.species)})`} opacity={p(T.caution + 0.8, T.species)}>
                        <Skull />
                      </g>
                    ) : (
                      <g transform={`translate(90 120) scale(${bounce(T.caution + 0.5)})`}>
                        <circle r={46} fill="#4caf6a" stroke={INK} strokeWidth={8} />
                        <path d="M-18 2 l 14 16 l 24 -30" fill="none" stroke={CREAM} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
            {/* "harus dimasak" badge */}
            <g transform={`translate(540 1290) scale(${cookedBadge})`}>
              <rect x={-250} y={-52} width={500} height={104} rx={52} fill={INK} />
              <text y={17} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={46} fill={GOLD}>
                HARUS DIMASAK
              </text>
            </g>
          </g>
        ) : null}

        {/* ---------- BEAT 7: back on the beach — don't eat wild ones ---------- */}
        {inBeat(T.beach, 99) ? (
          <g>
            {/* star settling on the sand (sea strip + waves + footprints come from BeachFloor) */}
            <g transform={`translate(540 ${interpolate(beachIn, [0, 1], [1250, 990]) + bob * 0.3}) scale(${1.05})`}>
              <Starfish r={230} blink={blink} />
            </g>
            {/* crossed-out fork */}
            <g transform="translate(860 1300)">
              <g transform={`scale(${bounce(T.beach + 0.7)}) rotate(-12)`}>
                <path d="M0 -95 v 190 M-44 -95 q0 -64 44 -64 q44 0 44 64 M-44 -95 v 54 M0 -95 v 54 M44 -95 v 54" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
              </g>
              <g opacity={crossOut}>
                <circle r={132} fill="none" stroke={CORAL} strokeWidth={18} />
                <line x1={-93} y1={-93} x2={93} y2={93} stroke={CORAL} strokeWidth={18} strokeLinecap="round" />
              </g>
            </g>
          </g>
        ) : null}
      </svg>

      {/* ---------- beat titles ---------- */}
      <Title from={0} to={T.china} top={200} size={104}>BINTANG LAUT<br />BOLEH DIMAKAN?</Title>
      <Title from={T.china} to={T.gonad} color={titleColor} shadow={titleShadow}>Di jalanan<br />China</Title>
      <Title from={T.gonad} to={T.taste} size={80}>Yang dimakan<br />cuma gonadnya</Title>
      <Title from={T.taste} to={T.boil} color={CREAM} shadow="0 8px 0 rgba(0,0,0,0.35)">Asin, krimi,<br />kayak uni</Title>
      <Title from={T.boil} to={T.caution} color={CREAM} shadow="0 8px 0 rgba(0,0,0,0.35)">Direbus dulu<br />di air garam</Title>
      <Title from={T.caution} to={T.beach} size={84}>Nggak semua!<br />Ada yang beracun</Title>
      <Title from={T.beach} to={99} size={84}>Nemu di pantai?<br />Jangan dimakan!</Title>

      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      <SfxCue at={Math.round(T.answer * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.china * FPS)} name="whoosh" volume={0.45} />
      <SfxCue at={Math.round(T.gonad * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.taste * FPS)} name="shimmer" volume={0.35} />
      <SfxCue at={Math.round(T.boil * FPS)} name="whoosh" volume={0.4} />
      <SfxCue at={Math.round(T.caution * FPS)} name="bass-hit" volume={0.5} />
      <SfxCue at={Math.round(T.beach * FPS)} name="ding" volume={0.5} />

      <KaraokeCaption words={narration.words} bottom={230} textSize={58} highlightColor={GOLD} baseColor={CREAM} textShadow="0 4px 0 #2a1a12, 0 0 18px rgba(0,0,0,0.55)" />
    </AbsoluteFill>
  );
};