import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, springAt, type KineticPalette} from '../components/primitives/KineticKit';

/**
 * takut-gelap-fx — bespoke visuals for the "Kenapa kita takut gelap?" rev 2.
 * All frame-driven and deterministic; each renders inside a beat Sequence, so
 * `useCurrentFrame()` is beat-local. Hard-coded local times below mirror the
 * narration of THIS video (see takut-gelap-beats.tsx) — regenerate only with
 * the same voice script.
 */

const MONO = "'DejaVu Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

/* ------------------------- Beat 1: flashlight cone ------------------------ */

/** A lamp in the bottom-left sweeping an amber cone across the night paper. */
export const FlashlightCone: React.FC<{palette: KineticPalette}> = ({palette}) => {
  const frame = useCurrentFrame();
  const sweep = interpolate(frame, [0, 70], [-7, 5], {...CLAMP, easing: Easing.inOut(Easing.quad)});
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <g transform={`rotate(${sweep} 90 1560)`}>
        <polygon points="90,1560 1080,520 1080,1120" fill={palette.accent} opacity={0.13} />
        <polygon points="90,1560 830,430 1000,560" fill={palette.accent} opacity={0.1} />
        <circle cx="90" cy="1560" r={22 + (frame % 24 < 12 ? 2 : 0)} fill={palette.accent} />
        <circle cx="90" cy="1560" r="42" fill="none" stroke={palette.accent} strokeWidth="5" opacity={0.45} />
      </g>
    </svg>
  );
};

/* ----------------------- Beat 2: ancestral timeline ----------------------- */

/** Draw-on timeline "leluhur → kamu"; the amber fill sweeps while the VO
 *  says "menyelamatkan leluhur kita jutaan tahun" (local 0–100f). */
export const TimelineBar: React.FC<{palette: KineticPalette}> = ({palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const draw = interpolate(frame, [0, 40], [0, 1], {...CLAMP, easing: Easing.out(Easing.cubic)});
  const fill = interpolate(frame, [18, 96], [0, 1], CLAMP);
  const endPop = springAt(frame, fps, 98, 12, 260);
  const ticks = [0, 232, 464, 696, 928];
  return (
    <svg width="928" height="130" viewBox="0 0 928 130" style={{marginTop: 26}}>
      <line x1={0} y1={64} x2={928 * draw} y2={64} stroke={palette.ink} strokeWidth={5} opacity={0.5} />
      {ticks.map((x) => (
        <line key={x} x1={x} y1={52} x2={x} y2={76} stroke={palette.ink} strokeWidth={5} opacity={draw > x / 928 ? 0.7 : 0} />
      ))}
      <line x1={0} y1={64} x2={928 * fill} y2={64} stroke={palette.accent} strokeWidth={10} />
      {fill > 0.02 ? <circle cx={928 * fill} cy={64} r={13 + Math.sin(frame / 5) * 2} fill={palette.accent} /> : null}
      <text x={2} y={112} fontFamily={MONO} fontSize={24} fontWeight={700} fill={palette.ink} opacity={0.55}>3.000.000 TAHUN LALU</text>
      <text x={926} y={40} textAnchor="end" fontFamily={MONO} fontSize={26} fontWeight={700} fill={palette.accent} opacity={endPop} transform={`translate(0 ${(1 - endPop) * 14})`}>
        KAMU DI SINI
      </text>
    </svg>
  );
};

/* --------------------- Beat 3: eye that closes (buta) --------------------- */

/** An almond eye that squints shut on "mata kita buta" (local ~30–48), then
 *  trembles faintly while closed. */
export const BigEye: React.FC<{palette: KineticPalette}> = ({palette}) => {
  const frame = useCurrentFrame();
  const close = interpolate(frame, [30, 48], [0, 1], {...CLAMP, easing: Easing.inOut(Easing.quad)});
  const tremble = close > 0.95 ? Math.sin(frame * 0.9) * 1.6 : 0;
  return (
    <svg width={340} height={190} viewBox="0 0 340 190" style={{marginTop: 20}}>
      <g transform={`translate(170 95) rotate(${tremble}) translate(-170 -95)`}>
        <g transform={`translate(0 95) scale(1 ${1 - close * 0.92}) translate(0 -95)`}>
          <path d="M30,95 Q170,5 310,95 Q170,185 30,95 Z" fill="none" stroke={palette.ink} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={170} cy={95} r={46} fill={palette.accent} />
          <circle cx={170} cy={95} r={17} fill={palette.paper} />
          <circle cx={170} cy={95} r={46} fill="none" stroke={palette.ink} strokeWidth={4} opacity={0.4} />
        </g>
        {close > 0.92 ? <path d="M70,100 Q170,132 270,100" fill="none" stroke={palette.ink} strokeWidth={9} strokeLinecap="round" /> : null}
      </g>
    </svg>
  );
};

/* ----------------------- Beat 3: lux fact chip ----------------------------- */

/** Concrete numbers: daylight vs. a dark night, in lux (decimal comma, id-ID). */
export const FactChip: React.FC<{palette: KineticPalette}> = ({palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // pops 0.5 s after "mata kita buta" (the block pin in takut-gelap-beats) —
  // local 24 + 0.5s * 30fps = 39. Beat 3 spans local 0–58.
  const s = springAt(frame, fps, 39, 12, 260);
  return (
    <div
      style={{
        marginTop: 18,
        display: 'inline-block',
        fontFamily: MONO,
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: '0.04em',
        color: palette.ink,
        background: palette.card,
        border: `4px solid ${palette.accent}`,
        padding: '12px 22px 10px',
        ...stampLike(s),
      }}
    >
      SIANG 10.000 LUX <span style={{color: palette.accent}}>→</span> MALAM 0,1 LUX
    </div>
  );
};

const stampLike = (s: number): React.CSSProperties => ({
  opacity: s > 0 ? 1 : 0,
  transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px)`,
});

/* --------------------- Beat 7: night-walker silhouette -------------------- */

/** Tiny silhouette strolling across the bottom on "yang jalan malam…" —
 *  enters local ~58 (pinned by `say`), simple two-phase leg swing. */
export const NightWalker: React.FC<{palette: KineticPalette}> = ({palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ENTER = 58;
  const s = springAt(frame, fps, ENTER, 12, 260);
  const t = Math.max(0, frame - ENTER);
  const walkX = interpolate(t, [0, 74], [0, 520], {...CLAMP, easing: Easing.inOut(Easing.quad)});
  const phase = t * 0.34;
  const legA = Math.sin(phase) * 24;
  const legB = Math.sin(phase + Math.PI) * 24;
  const bob = Math.sin(phase * 2) * 3;
  const limb = (deg: number, from: [number, number], len: number): [number, number] => {
    const r = (deg * Math.PI) / 180;
    return [from[0] + Math.sin(r) * len, from[1] + Math.cos(r) * len];
  };
  const hip: [number, number] = [100, 96];
  const shoulder: [number, number] = [100, 60];
  const [l1x, l1y] = limb(legA, hip, 44);
  const [l2x, l2y] = limb(legB, hip, 44);
  const [a1x, a1y] = limb(-legB * 0.7, shoulder, 34);
  const [a2x, a2y] = limb(-legA * 0.7, shoulder, 34);
  return (
    <svg width="928" height={150} viewBox="0 0 928 150" style={{marginTop: 8, opacity: s > 0 ? 1 : 0}}>
      <g transform={`translate(${(1 - s) * -60} 0)`}>
        <line x1={40} y1={142} x2={888} y2={142} stroke={palette.ink} strokeWidth={4} strokeDasharray="2 14" opacity={0.4} />
        <g transform={`translate(${walkX} ${bob})`} stroke={palette.ink} strokeWidth={10} strokeLinecap="round" fill="none">
          <circle cx={100} cy={36} r={17} fill={palette.ink} stroke="none" />
          <line x1={100} y1={54} x2={100} y2={96} />
          <line x1={100} y1={96} x2={l1x} y2={l1y} />
          <line x1={100} y1={96} x2={l2x} y2={l2y} />
          <line x1={100} y1={60} x2={a1x} y2={a1y} />
          <line x1={100} y1={60} x2={a2x} y2={a2y} />
        </g>
      </g>
    </svg>
  );
};

/* --------------------- Wrapper overlay: monster eyes ---------------------- */

/** Pair of amber eyes blinking in the dark — the "unseen" made visible.
 *  Rendered at composition level (not inside a beat), frames `from → to`. */
export const MonsterEyes: React.FC<{palette: KineticPalette; from: number; to: number}> = ({palette, from, to}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - from;
  if (frame < from || frame > to) return null;
  const span = to - from;
  const inS = springAt(local, fps, 0, 10, 260);
  const fadeOut = interpolate(local, [span - 20, span], [1, 0], CLAMP);
  const blink = local % 84 < 7 ? 0.1 : 1;
  const sway = Math.sin(local / 47) * 12;
  const eye = (cx: number, tilt: number) => (
    <g transform={`translate(${cx} 60) rotate(${tilt}) scale(1 ${blink})`}>
      <ellipse cx={0} cy={0} rx={48} ry={26} fill={palette.accent} />
      <ellipse cx={0} cy={2} rx={7} ry={19} fill={palette.paper} />
    </g>
  );
  return (
    <div style={{position: 'absolute', right: 110, top: 620, opacity: inS * fadeOut, transform: `translateX(${sway}px) scale(${interpolate(inS, [0, 1], [0.6, 1])})`}}>
      <svg width={280} height={120} viewBox="0 0 280 120">
        {eye(70, -8)}
        {eye(210, 8)}
      </svg>
    </div>
  );
};
