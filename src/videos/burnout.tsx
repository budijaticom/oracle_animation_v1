import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {WORKER, Worker} from '../components/brand/Worker';
import {findPhrase} from '../lib/kinetic-gen';
import {theme} from '../theme';
import narrationJson from '../../public/narration/burnout/narration.json';

const narration = narrationJson as Narration;
const FPS = 30;
const PAPER = '#f4ead8';
const INK = '#22303d';
const TEAL = '#2f6f7c';
const TEAL_DARK = '#1f4a54';
const AMBER = '#e0912f';
const GREEN = '#3f9b6e';
const ROSE = '#d97b6c';
const CREAM = '#fff4de';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Start (s) of a spoken phrase. Throws, so a script edit can't silently desync the picture. */
const at = (phrase: string) => {
  const i = findPhrase(narration.words, phrase);
  if (i === null) throw new Error(`burnout: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

const T = {
  hook: at('Burnout'),
  pile: at("It's stress"),
  who: at('The WHO'),
  battery: at('Think of your energy'),
  drains: at('Every task drains'),
  refills: at('work also refills'),
  outpaces: at('drain outpaces the refill'),
  oneday: at('One bad day'),
  chronic: at('the unmanaged'),
  fix: at('the fix'),
  recovery: at('putting the recovery'),
  flat: at('keeps the battery'),
};

export const BURNOUT_FRAMES = Math.ceil((narration.duration + 1) * FPS);

/** Background colour per beat — hard cut, no crossfade. */
const bgFor = (t: number): string => {
  if (t < T.pile) return PAPER;
  if (t < T.who) return '#efe2cb';
  if (t < T.battery) return TEAL_DARK;
  if (t < T.drains) return PAPER;
  if (t < T.refills) return '#efe2cb';
  if (t < T.outpaces) return TEAL_DARK;
  if (t < T.oneday) return '#efe2cb';
  if (t < T.chronic) return PAPER;
  if (t < T.fix) return TEAL_DARK;
  if (t < T.recovery) return '#efe2cb';
  return TEAL_DARK;
};

/** True when the beat's background is the dark teal — keep title colour in sync with bgFor(). */
const dark = (t: number) => bgFor(t) === TEAL_DARK;

/** Standardised beat title: pops in with spring, hard-cuts out at `to` (seconds). */
const Title: React.FC<{from: number; to: number; children: React.ReactNode; size?: number; color?: string; top?: number; shadow?: string}> = ({
  from, to, children, size = 88, color = INK, top = 150, shadow = CREAM,
}) => {
  const frame = useCurrentFrame();
  if (frame < from * FPS || frame >= to * FPS) return null;
  const s = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 11, stiffness: 180}});
  return (
    <div style={{position: 'absolute', top, left: 50, right: 50, textAlign: 'center', fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: size, lineHeight: 1.06, color, textShadow: `0 7px 0 ${shadow}`, transform: `scale(${0.7 + 0.3 * s})`}}>
      {children}
    </div>
  );
};

/** A rounded pill label — used for task / refill chips. */
const Chip: React.FC<{x: number; y: number; text: string; fill?: string; color?: string; scale?: number; rot?: number}> = ({
  x, y, text, fill = INK, color = CREAM, scale = 1, rot = 0,
}) => {
  const w = text.length * 30 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <rect x={-w / 2} y={-34} width={w} height={68} rx={34} fill={fill} stroke={INK} strokeWidth={7} />
      <text y={13} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={38} fill={color}>{text}</text>
    </g>
  );
};

/** A vertical bar with a label under it — for the drain/refill comparison. */
const Bar: React.FC<{x: number; h: number; color: string; label: string; sub?: string}> = ({x, h, color, label, sub}) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-52} y={-h} width={104} height={h} rx={14} fill={color} stroke={INK} strokeWidth={8} />
    <text y={44} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={34} fill={INK}>{label}</text>
    {sub ? <text y={82} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={26} fill={INK} opacity={0.7}>{sub}</text> : null}
  </g>
);

export const Burnout: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing});
  const bounce = (a: number) => spring({frame: frame - a * fps, fps, config: {damping: 9, stiffness: 140}});
  const inBeat = (from: number, to: number) => t >= from && t < to;
  const blink = frame % 70 < 4;
  const isDark = dark(t);
  const titleColor = isDark ? CREAM : INK;
  const titleShadow = isDark ? '0 7px 0 rgba(0,0,0,0.4)' : CREAM;

  // --- charge (battery) evolves across beats ---
  let charge = 0.85;
  if (t >= T.hook && t < T.pile) charge = 0.85;
  else if (t < T.who) charge = interpolate(t, [T.pile, T.who], [0.8, 0.62], clamp);
  else if (t < T.battery) charge = 0.6;
  else if (t < T.drains) charge = interpolate(t, [T.battery, T.drains], [0.6, 0.55], clamp);
  else if (t < T.refills) charge = interpolate(t, [T.drains, T.refills], [0.6, 0.28], clamp);
  else if (t < T.outpaces) charge = interpolate(t, [T.refills, T.outpaces], [0.3, 0.58], clamp);
  else if (t < T.oneday) charge = interpolate(t, [T.outpaces, T.oneday], [0.55, 0.25], clamp);
  else if (t < T.chronic) charge = interpolate(t, [T.oneday, T.oneday + 0.6], [0.3, 0.55], clamp);
  else if (t < T.fix) charge = 0.28;
  else if (t < T.recovery) charge = interpolate(t, [T.fix, T.recovery], [0.3, 0.4], clamp);
  else if (t < T.flat) charge = interpolate(t, [T.recovery, T.flat], [0.4, 0.7], clamp);
  else charge = 0.78;

  // --- face expression per beat ---
  const tired = (t >= T.pile && t < T.who) || (t >= T.drains && t < T.refills) || (t >= T.chronic && t < T.fix);
  const worried = (t >= T.who && t < T.battery) || (t >= T.outpaces && t < T.oneday);
  const happy = t >= T.recovery;

  // --- per-beat motion ---
  const hookPop = bounce(T.hook);
  const pile = p(T.pile, T.pile + 1.6);
  const whoIn = bounce(T.who);
  const batteryZoom = p(T.battery, T.battery + 0.8);
  const drainStep = p(T.drains, T.drains + 2.6);
  const refillStep = p(T.refills, T.refills + 2.4);
  const week = p(T.outpaces, T.oneday);
  const onedayDip = p(T.oneday, T.oneday + 0.5);
  const chronicStack = p(T.chronic, T.chronic + 1.4);
  const fixIn = bounce(T.fix);
  const recoveryIn = p(T.recovery, T.recovery + 1.2);
  const flatHold = p(T.flat, T.flat + 0.8);

  // worker placement
  const workerY = 1080;
  const workerScale = 1.15;

  return (
    <AbsoluteFill style={{backgroundColor: bgFor(t)}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* ---- BEAT 1: hook — burnout isn't one hard day ---- */}
        {inBeat(0, T.pile) ? (
          <g>
            <g transform={`translate(540 ${workerY}) scale(${workerScale * hookPop})`}>
              <Worker charge={charge} blink={blink} happy desk={false} />
            </g>
            {/* a single "hard day" cloud, not a storm */}
            <g transform={`translate(540 640) scale(${hookPop})`} opacity={0.9}>
              <path d="M -150 40 q -60 0 -60 -50 q 0 -46 52 -50 q 10 -46 62 -46 q 52 0 62 46 q 52 4 52 50 q 0 50 -60 50 Z" fill={CREAM} stroke={INK} strokeWidth={9} />
              <text y={12} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={INK}>ONE HARD DAY</text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 2: stress keeps piling up ---- */}
        {inBeat(T.pile, T.who) ? (
          <g>
            {/* load chips stacking above the worker */}
            {['DEADLINES', 'EMAILS', 'MEETINGS', 'TASKS'].map((label, i) => {
              const s = spring({frame: frame - (T.pile + 0.3 + i * 0.4) * FPS, fps: FPS, config: {damping: 10, stiffness: 160}});
              return <Chip key={label} x={540 + (i % 2 ? 190 : -190)} y={560 + i * 96} text={label} fill={i % 2 ? TEAL : INK} color={CREAM} scale={s} rot={i % 2 ? 4 : -4} />;
            })}
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} tired desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 3: WHO — chronic workplace stress, not managed ---- */}
        {inBeat(T.who, T.battery) ? (
          <g>
            <g transform={`translate(540 620) scale(${whoIn})`}>
              <rect x={-330} y={-150} width={660} height={300} rx={30} fill={CREAM} stroke={INK} strokeWidth={10} />
              <rect x={-330} y={-150} width={660} height={78} rx={30} fill={TEAL} stroke={INK} strokeWidth={10} />
              <text y={-96} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={52} fill={CREAM}>WHO · ICD-11</text>
              <text y={10} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={INK}>CHRONIC WORKPLACE</text>
              <text y={66} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={44} fill={INK}>STRESS — NOT MANAGED</text>
              <text y={118} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={30} fill={INK} opacity={0.7}>an occupational phenomenon</text>
            </g>
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} worried desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 4: think of your energy like a battery ---- */}
        {inBeat(T.battery, T.drains) ? (
          <g>
            <g transform={`translate(540 ${workerY}) scale(${workerScale * (1 + 0.06 * batteryZoom)})`}>
              <Worker charge={charge} blink={blink} desk />
            </g>
            {/* big battery callout beside the worker */}
            <g transform={`translate(540 640) scale(${batteryZoom})`}>
              <rect x={-230} y={-90} width={400} height={180} rx={26} fill={WORKER.gaugeFrame} />
              <rect x={170} y={-52} width={30} height={104} rx={12} fill={WORKER.gaugeFrame} />
              <rect x={-212} y={-72} width={344} height={144} rx={16} fill={WORKER.empty} />
              <g transform={`translate(-212 -72) scale(${Math.max(0.02, charge)} 1)`}>
                <rect width={344} height={144} rx={16} fill={GREEN} />
              </g>
              <text y={170} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={52} fill={CREAM}>YOUR ENERGY</text>
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 5: every task drains it ---- */}
        {inBeat(T.drains, T.refills) ? (
          <g>
            {/* task chips dropping, each with a downward arrow */}
            {['DEADLINES', 'EMAILS', 'TOUGH CONVOS'].map((label, i) => {
              const s = spring({frame: frame - (T.drains + 0.3 + i * 0.8) * FPS, fps: FPS, config: {damping: 10, stiffness: 160}});
              return (
                <g key={label}>
                  <Chip x={540 + (i - 1) * 300} y={560} text={label} fill={ROSE} color={CREAM} scale={s} />
                  <path d={`M ${540 + (i - 1) * 300} 620 l 0 60 M ${540 + (i - 1) * 300 - 18} 662 l 18 22 l 18 -22`} fill="none" stroke={AMBER} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={s} />
                </g>
              );
            })}
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} tired desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 6: but work also refills it ---- */}
        {inBeat(T.refills, T.outpaces) ? (
          <g>
            {/* refill chips rising */}
            {['REST', 'TIME OFF', 'IT MATTERS'].map((label, i) => {
              const s = spring({frame: frame - (T.refills + 0.3 + i * 0.7) * FPS, fps: FPS, config: {damping: 10, stiffness: 160}});
              return (
                <g key={label}>
                  <Chip x={540 + (i - 1) * 300} y={600} text={label} fill={GREEN} color={CREAM} scale={s} />
                  <path d={`M ${540 + (i - 1) * 300} 540 l 0 -60 M ${540 + (i - 1) * 300 - 18} 498 l 18 -22 l 18 22`} fill="none" stroke={AMBER} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={s} />
                </g>
              );
            })}
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} happy={t >= T.refills + 2} desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 7: drain outpaces refill, week after week ---- */}
        {inBeat(T.outpaces, T.oneday) ? (
          <g>
            {/* three weeks: drain bar grows faster than the refill bar each time */}
            {[0, 1, 2].map((i) => {
              const wx = 210 + i * 330;
              const appear = spring({frame: frame - (T.outpaces + 0.2 + i * 0.25) * FPS, fps: FPS, config: {damping: 9, stiffness: 150}});
              const drainH = (240 + i * 120) * appear;
              const refillH = (200 + i * 50) * appear;
              return (
                <g key={i}>
                  <g transform={`translate(${wx} 940)`}>
                    <rect x={-96} y={-drainH} width={90} height={drainH} rx={12} fill={ROSE} stroke={INK} strokeWidth={7} />
                    <rect x={6} y={-refillH} width={90} height={refillH} rx={12} fill={GREEN} stroke={INK} strokeWidth={7} />
                    <line x1={-120} y1={10} x2={120} y2={10} stroke={INK} strokeWidth={7} />
                    <text y={62} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={38} fill={INK}>WEEK {i + 1}</text>
                  </g>
                </g>
              );
            })}
            {/* legend: drain vs refill */}
            <g transform={`translate(540 1100) opacity(${p(T.outpaces + 0.35, T.outpaces + 0.65)})`}>
              <rect x={-170} y={-34} width={54} height={34} rx={8} fill={ROSE} stroke={INK} strokeWidth={6} />
              <text x={-104} y={-6} fontFamily={theme.fonts.sans} fontWeight={900} fontSize={34} fill={INK}>DRAIN</text>
              <rect x={70} y={-34} width={54} height={34} rx={8} fill={GREEN} stroke={INK} strokeWidth={6} />
              <text x={136} y={-6} fontFamily={theme.fonts.sans} fontWeight={900} fontSize={34} fill={INK}>REFILL</text>
            </g>
            <g transform={`translate(540 1410) scale(0.72)`}>
              <Worker charge={charge} blink={blink} worried desk={false} slump={12} />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 8: one bad day won't do it ---- */}
        {inBeat(T.oneday, T.chronic) ? (
          <g>
            {/* a single small dip, then straight back up — one day is nothing */}
            <g transform={`translate(540 660) scale(${bounce(T.oneday)})`}>
              <path d="M -330 0 C -230 -70 -150 -70 -40 0 C 20 38 80 38 140 0 C 220 -55 290 -55 330 -10" fill="none" stroke={AMBER} strokeWidth={16} strokeLinecap="round" />
              <circle cx={80} cy={30} r={22} fill={ROSE} stroke={INK} strokeWidth={7} />
              <text x={80} y={118} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={48} fill={INK}>1 DAY</text>
            </g>
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} happy desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 9: the unmanaged, never-ending kind ---- */}
        {inBeat(T.chronic, T.fix) ? (
          <g>
            {/* an endless tall stack of load chips */}
            {Array.from({length: 7}).map((_, i) => {
              const s = spring({frame: frame - (T.chronic + i * 0.18) * FPS, fps: FPS, config: {damping: 10, stiffness: 160}});
              const labels = ['TASK', 'TASK', 'TASK', 'TASK', 'TASK', 'TASK', 'TASK'];
              return <Chip key={i} x={540 + (i % 2 ? 40 : -40)} y={520 + i * 78} text={labels[i]} fill={i % 2 ? TEAL : INK} color={CREAM} scale={s} rot={i % 2 ? 3 : -3} />;
            })}
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} tired desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 10: the fix isn't just doing less ---- */}
        {inBeat(T.fix, T.recovery) ? (
          <g>
            {/* "doing less" alone, crossed out */}
            <g transform={`translate(540 640) scale(${fixIn})`}>
              <Chip x={0} y={0} text="JUST DO LESS" fill={INK} color={CREAM} scale={1} />
              <g opacity={p(T.fix + 0.6, T.fix + 1.0)}>
                <line x1={-190} y1={-46} x2={190} y2={46} stroke={ROSE} strokeWidth={16} strokeLinecap="round" />
                <line x1={-190} y1={46} x2={190} y2={-46} stroke={ROSE} strokeWidth={16} strokeLinecap="round" />
              </g>
            </g>
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} worried desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 11: putting the recovery back in ---- */}
        {inBeat(T.recovery, T.flat) ? (
          <g>
            {/* recovery chips flowing back into the gauge */}
            {['REST', 'TIME OFF', 'AUTONOMY', 'SUPPORT'].map((label, i) => {
              const s = spring({frame: frame - (T.recovery + i * 0.28) * FPS, fps: FPS, config: {damping: 10, stiffness: 160}});
              return <Chip key={label} x={540 + (i % 2 ? 220 : -220)} y={560 + Math.floor(i / 2) * 96} text={label} fill={GREEN} color={CREAM} scale={s} rot={i % 2 ? 4 : -4} />;
            })}
            <g transform={`translate(540 ${workerY}) scale(${workerScale})`}>
              <Worker charge={charge} blink={blink} happy desk />
            </g>
          </g>
        ) : null}

        {/* ---- BEAT 12: the half that keeps the battery from running flat ---- */}
        {inBeat(T.flat, 99) ? (
          <g>
            <g transform={`translate(540 ${workerY}) scale(${workerScale * (1 + 0.03 * flatHold)})`}>
              <Worker charge={charge} blink={blink} happy desk />
            </g>
            {/* end stamp */}
            <g transform={`translate(540 620) scale(${bounce(T.flat + 0.3)})`}>
              <rect x={-360} y={-90} width={720} height={180} rx={30} fill={INK} />
              <text y={-8} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={54} fill={CREAM}>PUT THE</text>
              <text y={58} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={54} fill={AMBER}>RECOVERY BACK IN</text>
            </g>
          </g>
        ) : null}
      </svg>

      {/* ---------- beat titles ---------- */}
      <Title from={0} to={T.pile} size={92}>BURNOUT ISN'T<br />ONE HARD DAY</Title>
      <Title from={T.pile} to={T.who} size={84}>STRESS KEEPS<br />PILING UP</Title>
      <Title from={T.who} to={T.battery} color={titleColor} shadow={titleShadow} size={72}>THE WHO'S WORD<br />FOR UNMANAGED STRESS</Title>
      <Title from={T.battery} to={T.drains} size={80}>THINK OF ENERGY<br />LIKE A BATTERY</Title>
      <Title from={T.drains} to={T.refills} color={titleColor} shadow={titleShadow} size={80}>EVERY TASK<br />DRAINS IT</Title>
      <Title from={T.refills} to={T.outpaces} color={titleColor} shadow={titleShadow} size={80}>BUT WORK<br />ALSO REFILLS IT</Title>
      <Title from={T.outpaces} to={T.oneday} color={titleColor} shadow={titleShadow} size={72}>WHEN DRAIN<br />OUTPACES REFILL</Title>
      <Title from={T.oneday} to={T.chronic} size={84}>ONE BAD DAY<br />WON'T DO IT</Title>
      <Title from={T.chronic} to={T.fix} color={titleColor} shadow={titleShadow} size={76}>THE NEVER-<br />ENDING KIND</Title>
      <Title from={T.fix} to={T.recovery} size={84}>THE FIX ISN'T<br />JUST DOING LESS</Title>
      <Title from={T.recovery} to={T.flat} color={titleColor} shadow={titleShadow} size={80}>PUT THE RECOVERY<br />BACK IN</Title>
      <Title from={T.flat} to={99} color={titleColor} shadow={titleShadow} size={80}>KEEP THE BATTERY<br />FROM RUNNING FLAT</Title>

      {narration.audio ? <Audio src={staticFile(narration.audio)} /> : null}
      <SfxCue at={Math.round(T.hook * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.pile * FPS)} name="whoosh" volume={0.45} />
      <SfxCue at={Math.round(T.who * FPS)} name="ding" volume={0.5} />
      <SfxCue at={Math.round(T.battery * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.drains * FPS)} name="tick" volume={0.4} />
      <SfxCue at={Math.round(T.refills * FPS)} name="shimmer" volume={0.35} />
      <SfxCue at={Math.round(T.outpaces * FPS)} name="bass-hit" volume={0.5} />
      <SfxCue at={Math.round(T.oneday * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.chronic * FPS)} name="bass-hit" volume={0.45} />
      <SfxCue at={Math.round(T.fix * FPS)} name="pop" volume={0.5} />
      <SfxCue at={Math.round(T.recovery * FPS)} name="shimmer" volume={0.4} />
      <SfxCue at={Math.round(T.flat * FPS)} name="ding" volume={0.5} />

      <KaraokeCaption words={narration.words} bottom={230} textSize={56} highlightColor={AMBER} baseColor={CREAM} textShadow="0 4px 0 #22303d, 0 0 18px rgba(0,0,0,0.55)" />
    </AbsoluteFill>
  );
};