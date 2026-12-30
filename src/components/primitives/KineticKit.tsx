import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {theme} from '../../theme';
import {SfxCue} from '../../audio/SfxCue';
import {KaraokeCaption} from './KaraokeCaption';
import type {NarrationWord} from '../../audio/types';
import {fillFor, cssGradient, textGradient, GradientDefs} from '../../styles/gradient';

/**
 * Kinetic-typography kit — the "1970s technical report / risograph print"
 * style shared by the explainer videos (ai-mistake, why-agents, …).
 *
 * Design reference: cream paper, black ink, ONE accent (signal red), hard
 * offset shadows, mono figure labels.
 *
 * A video built on this kit is *data*, not N hand-written scenes: a `Beat[]`
 * array (each a small declarative body layout) plus sparse SFX cues. The
 * `Kinetic` renderer turns that into the composition. Bespoke visuals
 * (org charts, rulers, sliding chips) go in a beat's `custom` block.
 *
 * Usage:
 *   const beats: Beat[] = [{start:0, end:7, label:"The gate", body:[{kind:"head",...}]}, ...];
 *   export const MyVideo = () => (
 *     <Kinetic beats={beats} sfx={[...]} audio={narration.audio} words={narration.words} palette={risograph} />
 *   );
 */

export const MONO = "'DejaVu Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
export const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export interface KineticPalette {
  paper: string;
  card: string;
  ink: string;
  accent: string;
  accentBright: string;
  inkSoft: string;
  sans: string;
  /** seconds → composition frame (default fps 30). */
  S?: (seconds: number) => number;
  /** dot-grid colour override — default is dark ink dots for light paper.
   *  Night palettes pass a faint light tone so the grid reads as stars. */
  dots?: string;
}

/** Default = the risograph / 1970s-report look. */
export const risograph: KineticPalette = {
  paper: '#f2ead8',
  card: '#f8f1e2',
  ink: '#1a1712',
  accent: '#d93a2b',
  accentBright: '#ff5b3c',
  inkSoft: 'rgba(26,23,18,0.55)',
  sans: theme.fonts.sans,
  S: (seconds) => Math.round(seconds * 30),
};

/* --------------------------------- Looks ----------------------------------- */
/* A `look` is the video-level art direction — grid, header style, type scale,
   entrance style, caption placement, background texture. Content (Beat[])
   stays independent of it, so the same beats can wear different looks.
   Rule of thumb: pick the look by topic and don't reuse the same look on two
   videos in a row; log it in VIDEO_LOG.md. */

export type KineticHeader = 'rule' | 'none' | 'tab';
export type KineticBackground = 'dots' | 'plain';
export type KineticEntrance = 'pop' | 'hard';

export interface KineticLook {
  /** display name for VIDEO_LOG.md, e.g. "technical report". */
  name: string;
  palette: KineticPalette;
  /** page grid: paddings, vertical justification, block alignment. */
  grid: {padTop: number; padSide: number; padBottom: number; justify: string; align: 'left' | 'center'};
  /** header/chrome style. */
  header: KineticHeader;
  /** multiplier on head font sizes. DANGER: beat heads are authored to fit
   *  the grid width — presets stay at 1.0; only raise this for beats that
   *  were authored (or verified) with headroom at a wider grid. */
  typeScale: number;
  /** 'pop' = spring pop-in per block; 'hard' = blocks cut in fully formed. */
  entrance: KineticEntrance;
  /** karaoke caption placement + size. */
  caption: {bottom: number; textSize: number};
  /** background texture. */
  background: KineticBackground;
}

/** The 1970s technical report / risograph print (current default). */
export const reportLook = (palette: KineticPalette): KineticLook => ({
  name: 'technical report',
  palette,
  grid: {padTop: 188, padSide: 76, padBottom: 420, justify: 'center', align: 'left'},
  header: 'rule',
  typeScale: 1,
  entrance: 'pop',
  caption: {bottom: 330, textSize: 62},
  background: 'dots',
});

/** Full-bleed poster: centred type, no header, hard cuts, clean paper.
 *  typeScale stays 1.0 — poster heads are authored-to-fit lines. */
export const posterLook = (palette: KineticPalette): KineticLook => ({
  name: 'full-bleed poster',
  palette,
  grid: {padTop: 200, padSide: 56, padBottom: 440, justify: 'center', align: 'center'},
  header: 'none',
  typeScale: 1,
  entrance: 'hard',
  caption: {bottom: 300, textSize: 66},
  background: 'plain',
});

/** Object-on-desk collage: tab header, roomier grid. */
export const deskLook = (palette: KineticPalette): KineticLook => ({
  name: 'object-on-desk collage',
  palette,
  grid: {padTop: 250, padSide: 96, padBottom: 460, justify: 'center', align: 'left'},
  header: 'tab',
  typeScale: 1,
  entrance: 'pop',
  caption: {bottom: 360, textSize: 60},
  background: 'plain',
});

/** Spring that stays at 0 before its start frame (local to the sequence). */
export const springAt = (frame: number, fps: number, at: number, damping = 14, stiffness = 240) => {
  if (frame < at) return 0;
  return spring({frame: frame - at, fps, config: {damping, stiffness, mass: 0.7}});
};

/* --------------------------------- Verbs ----------------------------------- */
/* Motion AFTER the entrance settles, so a beat never goes fully static:
   - pulseAt: one scale punch (fast attack, spring back) — e.g. exactly when the
     emphasised word is spoken.
   - shakeAt: quick decaying horizontal shake — a hit/exclamation.
   - drift:   slow continuous translate [dx, dy] px per second — keeps long
     holds alive (end cards, waiting beats).                                  */

export interface Verb {
  /** local frame for a scale punch. */
  pulseAt?: number;
  /** local frame for a quick decaying shake. */
  shakeAt?: number;
  /** local frame for a decaying rotate oscillation (alarm-ring wobble). */
  wobbleAt?: number;
  /** slow continuous drift [dx, dy] px per second. */
  drift?: [number, number];
}

/** Offset (px), extra scale and extra rotation contributed by the verbs at `frame`. */
export const verbOffset = (frame: number, fps: number, v?: Verb): {x: number; y: number; scale: number; rot: number} => {
  let x = 0;
  let y = 0;
  let scale = 1;
  let rot = 0;
  if (!v) return {x, y, scale, rot};
  if (v.drift) {
    const t = frame / fps;
    x += v.drift[0] * t;
    y += v.drift[1] * t;
  }
  if (v.shakeAt !== undefined && frame >= v.shakeAt) {
    const t = frame - v.shakeAt;
    const decay = Math.max(0, 1 - t / 9);
    x += Math.sin(t * 2.7) * 9 * decay;
  }
  if (v.wobbleAt !== undefined && frame >= v.wobbleAt) {
    const t = frame - v.wobbleAt;
    const decay = Math.max(0, 1 - t / 16);
    rot += Math.sin(t * 1.9) * 2.4 * decay;
  }
  if (v.pulseAt !== undefined && frame >= v.pulseAt) {
    const t = frame - v.pulseAt;
    const punch = t < 3 ? t / 3 : Math.max(0, 1 - (t - 3) / 10);
    scale = 1 + 0.12 * punch;
  }
  return {x, y, scale, rot};
};

/** Verb-only CSS (for containers that have no entrance animation). */
export const verbStyle = (frame: number, fps: number, v?: Verb): React.CSSProperties => {
  const {x, y, scale, rot} = verbOffset(frame, fps, v);
  if (x === 0 && y === 0 && scale === 1 && rot === 0) return {};
  return {transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rot}deg)`};
};

/** Hard pop-in: no fade, quick rise + settle. 0 before `at`. Composes with verbs. */
export const stamp = (s: number, origin = 'left center', v?: Verb, frame = 0, fps = 30): React.CSSProperties => {
  const {x, y, scale: vs, rot} = verbOffset(frame, fps, v);
  const enterY = interpolate(s, [0, 1], [40, 0]);
  const enterScale = interpolate(s, [0, 1], [1.06, 1]) * vs;
  return {
    opacity: s > 0 ? 1 : 0,
    transform: `translateY(${enterY}px) translate(${x}px, ${y}px) scale(${enterScale}) rotate(${rot}deg)`,
    transformOrigin: origin,
  };
};

/* ------------------------------- Backgrounds -------------------------------- */

/** Cream paper, faint dot grid, registration corner ticks. */
export const PaperStage: React.FC<{palette: KineticPalette; background?: KineticBackground}> = ({palette, background = 'dots'}) => {
  const corners: [number, number, number, number][] = [
    [44, 44, 1, 1],
    [1036, 44, -1, 1],
    [44, 1876, 1, -1],
    [1036, 1876, -1, -1],
  ];
  return (
    <AbsoluteFill style={{background: cssGradient(palette.paper, 'strong')}}>
      {background === 'dots' ? (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${palette.dots ?? 'rgba(26,23,18,0.09)'} 1.3px, transparent 1.4px)`,
            backgroundSize: '11px 11px',
            opacity: 0.5,
          }}
        />
      ) : null}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {corners.map(([x, y, dx, dy], i) => (
          <g key={i} stroke={fillFor(palette.ink)} strokeWidth="2" opacity="0.35">
            <line x1={x} y1={y} x2={x + 28 * dx} y2={y} />
            <line x1={x} y1={y} x2={x} y2={y + 28 * dy} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** The safe-area frame: top/side/bottom padding, block alignment. */
export const Stage: React.FC<{
  children: React.ReactNode;
  palette: KineticPalette;
  padTop?: number;
  padSide?: number;
  padBottom?: number;
  align?: 'left' | 'center';
}> = ({children, palette, padTop = 188, padSide = 76, padBottom = 420, align = 'left'}) => (
  <AbsoluteFill
    style={{
      padding: `${padTop}px ${padSide}px ${padBottom}px`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: align === 'center' ? 'center' : undefined,
      textAlign: align === 'center' ? 'center' : undefined,
      fontFamily: palette.sans,
      color: palette.ink,
    }}
  >
    {children}
  </AbsoluteFill>
);

/* ------------------------------ Shared chrome ------------------------------ */

export const SceneChrome: React.FC<{label: string; no: string; palette: KineticPalette; variant?: KineticHeader}> = ({
  label,
  no,
  palette,
  variant = 'rule',
}) => {
  if (variant === 'none') return null;
  if (variant === 'tab') {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 34,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            background: cssGradient(palette.accent),
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            padding: '10px 20px 8px',
            boxShadow: `6px 6px 0 ${palette.ink}`,
            transform: 'rotate(-1.2deg)',
          }}
        >
          <span style={textGradient(palette.paper)}>{label}</span>
        </span>
        <span style={{fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.12em', ...textGradient(palette.inkSoft), marginTop: 10}}>
          {no}
        </span>
      </div>
    );
  }
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: `3px solid ${palette.ink}`,
        paddingBottom: 14,
        marginBottom: 30,
        fontFamily: MONO,
        fontSize: 25,
        fontWeight: 700,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={textGradient(palette.ink)}>{label}</span>
      <span style={textGradient(palette.inkSoft)}>{no}</span>
    </div>
  );
};

export const Badge: React.FC<{children: React.ReactNode; palette: KineticPalette}> = ({children, palette}) => (
  <span
    style={{
      display: 'inline-block',
      background: cssGradient(palette.accent),
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: 28,
      letterSpacing: '0.1em',
      padding: '9px 18px 7px',
      boxShadow: `5px 5px 0 ${palette.ink}`,
      transform: 'rotate(-1.5deg)',
      whiteSpace: 'nowrap',
    }}
  >
    <span style={textGradient(palette.paper)}>{children}</span>
  </span>
);

export const KickerRow: React.FC<{badge?: string; children: React.ReactNode; palette: KineticPalette; align?: 'left' | 'center'}> = ({
  badge,
  children,
  palette,
  align,
}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: align === 'center' ? 'center' : undefined, gap: 18}}>
    {badge ? <Badge palette={palette}>{badge}</Badge> : <span style={{width: 20, height: 20, background: cssGradient(palette.accent)}} />}
    <span
      style={{
        fontFamily: MONO,
        fontSize: 26,
        fontWeight: 700,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        ...textGradient(palette.ink),
      }}
    >
      {children}
    </span>
  </div>
);

/** A diagonal strike-through line, animated with `s` (0→1). */
export const Strike: React.FC<{s: number; color?: string; height?: number; top?: string; rotate?: number}> = ({
  s,
  color,
  height = 18,
  top = '52%',
  rotate = -2,
}) => (
  <span
    style={{
      position: 'absolute',
      left: -12,
      right: -12,
      top,
      height,
      background: cssGradient(color),
      transformOrigin: 'left center',
      transform: `rotate(${rotate}deg) scaleX(${s})`,
    }}
  />
);

/* ------------------------------ Beat body blocks --------------------------- */
/* Every block animates a hard pop-in, timed by `at` (local frame). */

export interface LineItem {
  text: string;
  /** local frame the line pops in. */
  at: number;
  /** font size in px. */
  size: number;
  /** accent colour (the focal line). */
  accent?: boolean;
  /** letter-spacing override. */
  ls?: string;
  /** underline sweep, local frames [from, to]. */
  underline?: [number, number];
  /** dim to 40% opacity from this local frame on (a "crossed off" line). */
  dimAt?: number;
  /** strike this line from [from,to]. */
  strike?: [number, number];
}

export interface RowItem {
  no?: string;
  label: string;
  at: number;
}

export interface CardBlock extends Verb {
  kind: 'card';
  at: number;
  accent?: boolean;
  /** inner mono header row, e.g. "AI — ANSWER". */
  head?: [string, string];
  /** big numeric line, e.g. {value:"90", unit:"km/h"}. */
  big?: {value: string; unit?: string; strike?: boolean};
  /** footer mono line. */
  foot?: string;
  footColor?: 'ink' | 'accent';
}

export interface StampBlock extends Verb {
  kind: 'stamp';
  at: number;
  text: string;
  top: number;
  left?: number;
  /** red border + red text (vs. ink outline). */
  accent?: boolean;
  size?: number;
  rotate?: number;
  /** mono outline style (ink border, ink text) — e.g. "SOUNDS SURE". */
  mono?: boolean;
  /** hold opacity 0 until this local frame (then 1). */
  showAt?: number;
}

export type BodyBlock =
  | ({kind: 'head'; text: string; at?: number; size?: number; accent?: boolean; mt?: number;
      /** slight decorative rotation (deg). */
      rotate?: number;
      /** hollow outline text (transparent fill, accent stroke). */
      hollow?: boolean;
      /** amber sticker: accent background block behind the text. */
      bg?: boolean;
      /** no entrance animation — fully visible from the beat's first frame
       *  (hooks/thumbnails; animate emphasis with verbs instead). */
      instant?: boolean} & Verb)
  | ({kind: 'kicker'; text: string; badge?: string; at?: number; mb?: number;
      /** no entrance animation — visible from the beat's first frame. */
      instant?: boolean} & Verb)
  | ({kind: 'lines'; items: LineItem[]} & Verb)
  | ({kind: 'rows'; rows: RowItem[]; noColor?: boolean} & Verb)
  | ({kind: 'type'; text: string; at?: number; size?: number; accent?: boolean;
      /** characters per second for the typewriter reveal (default 15). */
      cps?: number} & Verb)
  | CardBlock
  | StampBlock
  | ({kind: 'custom'; render: React.ReactNode; /** hidden until this local frame (set by `say`/`at` pins). */ at?: number} & Verb);

/** Beat-level composition presets — vary the layout so not every beat is the
 *  same centred left column.
 *  - `column` (default): the classic left-aligned column, vertically centred.
 *  - `top`:    content hugs the top, right under the chrome rule.
 *  - `bottom`: content sits low, above the captions.
 *  - `bleed`:  full-width, tighter padding — for payoff / end-card punches.  */
export type KineticLayout = 'column' | 'top' | 'bottom' | 'bleed';

export const KINETIC_LAYOUTS: Record<KineticLayout, {padTop: number; padSide: number; padBottom: number; justify: string}> = {
  column: {padTop: 188, padSide: 76, padBottom: 420, justify: 'center'},
  top: {padTop: 236, padSide: 76, padBottom: 420, justify: 'flex-start'},
  bottom: {padTop: 188, padSide: 76, padBottom: 560, justify: 'flex-end'},
  bleed: {padTop: 150, padSide: 44, padBottom: 390, justify: 'center'},
};

export interface Beat {
  /** seconds the beat starts (composition-relative). */
  start: number;
  /** seconds the beat ends. */
  end: number;
  /** chrome label, e.g. "The gate". */
  label?: string;
  /** chrome page number, e.g. "13 / 18". */
  no?: string;
  /** the on-screen body layout, top to bottom. */
  body: BodyBlock[];
  /** composition preset (default `column`). */
  layout?: KineticLayout;
  /** set false to hide the chrome rule (label + page number) for this beat. */
  chrome?: boolean;
}

export interface KineticSfx {
  at: number; // seconds
  name: string;
  volume: number;
}

export interface KineticProps {
  beats: Beat[];
  palette: KineticPalette;
  /** art direction (grid/header/type/entrance/caption/background).
   *  Defaults to the `technical report` look built from `palette`. */
  look?: KineticLook;
  sfx?: KineticSfx[];
  /** narration audio path (relative to `public/`); omitted = silent. */
  audio?: string;
  audioVolume?: number;
  /** narration word timings for karaoke captions. */
  words?: NarrationWord[];
  /** hide captions from this second on (the end card spells the line itself). */
  captionsHiddenFrom?: number;
  captionsWordsPerLine?: number;
  captionsBottom?: number;
  captionsTextSize?: number;
}

/* --------------------------- Block renderers -------------------------------- */

/** Common look-derived options handed to block renderers by BeatView. */
interface BlockOpts {
  /** type scale multiplier (from the look). */
  scale?: number;
  /** hard entrance — no spring pop; blocks cut in fully formed at their `at`. */
  instant?: boolean;
  /** horizontal alignment of row-style blocks (from the look). */
  align?: 'left' | 'center';
}

/** Hard-cut entrance: fully formed from `at` on, nothing before it. */
const hardAt = (frame: number, at: number) => (frame >= at ? 1 : 0);

const Head: React.FC<{block: Extract<BodyBlock, {kind: 'head'}>; palette: KineticPalette; opts?: BlockOpts}> = ({block, palette, opts}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = block.instant || opts?.instant ? hardAt(frame, block.at ?? 0) : springAt(frame, fps, block.at ?? 0, 13, 250);
  const size = Math.round((block.size ?? 66) * (opts?.scale ?? 1));
  const base = stamp(s, 'left center', block, frame, fps);
  const rot = block.rotate ? ` rotate(${block.rotate}deg)` : '';
  const text = block.hollow ? (
    <span style={{color: 'transparent', WebkitTextStroke: `3px ${palette.accent}`}}>{block.text}</span>
  ) : block.bg ? (
    <span style={{background: cssGradient(palette.accent), padding: '2px 18px 8px', boxShadow: `6px 6px 0 ${palette.ink}`, display: 'inline-block'}}>
      <span style={textGradient(palette.paper)}>{block.text}</span>
    </span>
  ) : block.accent ? (
    <span style={{...textGradient(palette.accent)}}>{block.text}</span>
  ) : (
    <span style={textGradient(palette.ink)}>{block.text}</span>
  );
  return (
    <div style={{fontSize: size, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginTop: block.mt, ...base, transform: `${base.transform ?? ''}${rot}`}}>
      {text}
    </div>
  );
};

/** Typewriter line: characters reveal at `cps`, amber cursor blinks until done. */
const Type: React.FC<{block: Extract<BodyBlock, {kind: 'type'}>; palette: KineticPalette}> = ({block, palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const at = block.at ?? 0;
  const s = springAt(frame, fps, at, 13, 250);
  const cps = block.cps ?? 15;
  const chars = frame < at ? 0 : Math.min(block.text.length, Math.floor(((frame - at) / fps) * cps));
  const done = chars >= block.text.length;
  const halfPeriod = Math.max(6, Math.round(fps / 3));
  const cursorOn = (frame % (halfPeriod * 2)) < halfPeriod;
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: block.size ?? 40,
        fontWeight: 700,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        ...textGradient(block.accent ? palette.accent : palette.ink),
        ...stamp(s, 'left center', block, frame, fps),
      }}
    >
      {block.text.slice(0, chars)}
      <span style={{...textGradient(palette.accent), opacity: cursorOn || !done ? 1 : 0}}>|</span>
    </div>
  );
};

const Kicker: React.FC<{block: Extract<BodyBlock, {kind: 'kicker'}>; palette: KineticPalette; opts?: BlockOpts}> = ({block, palette, opts}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = block.instant || opts?.instant ? hardAt(frame, block.at ?? 0) : springAt(frame, fps, block.at ?? 0, 13, 250);
  return (
    <div style={{marginBottom: block.mb ?? 24, ...stamp(s, 'left center', block, frame, fps)}}>
      <KickerRow badge={block.badge} palette={palette} align={opts?.align}>
        {block.text}
      </KickerRow>
    </div>
  );
};

const Lines: React.FC<{block: Extract<BodyBlock, {kind: 'lines'}>; palette: KineticPalette; opts?: BlockOpts}> = ({block, palette, opts}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexDirection: 'column', ...verbStyle(frame, fps, block)}}>
      {block.items.map((it, i) => {
        const s = opts?.instant ? hardAt(frame, it.at) : springAt(frame, fps, it.at, 13, 250);
        const size = Math.round(it.size * (opts?.scale ?? 1));
        return (
          <div key={i} style={{position: 'relative', ...stamp(s, 'left center')}}>
            <span
              style={{
                display: 'inline-block',
                fontSize: size,
                fontWeight: 800,
                letterSpacing: it.ls ?? '-0.05em',
                lineHeight: 0.92,
                ...textGradient(it.accent ? palette.accent : undefined),
                opacity: it.dimAt && frame >= it.dimAt ? 0.42 : 1,
              }}
            >
              {it.text}
            </span>
            {it.strike ? (
              <Strike s={interpolate(frame, it.strike, [0, 1], {...CLAMP, easing: Easing.out(Easing.cubic)})} color={palette.accent} height={Math.max(12, size * 0.14)} />
            ) : null}
            {it.underline ? (
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: -8,
                  height: 10,
                  background: cssGradient(palette.accent),
                  transformOrigin: 'left center',
                  transform: `scaleX(${interpolate(frame, it.underline, [0, 1], CLAMP)})`,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const Rows: React.FC<{block: Extract<BodyBlock, {kind: 'rows'}>; palette: KineticPalette; opts?: BlockOpts}> = ({block, palette, opts}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 20, marginTop: 30, ...verbStyle(frame, fps, block)}}>
      {block.rows.map((row, i) => {
        const s = opts?.instant ? hardAt(frame, row.at) : springAt(frame, fps, row.at, 13, 250);
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              background: cssGradient(palette.card, 'strong'),
              border: `4px solid ${palette.ink}`,
              boxShadow: `8px 8px 0 ${palette.ink}`,
              padding: '18px 26px 16px',
              ...stamp(s, 'left center'),
            }}
          >
            {row.no ? (
              <span style={{fontFamily: MONO, fontSize: 34, fontWeight: 700, ...textGradient(block.noColor === false ? palette.inkSoft : palette.accent), width: 50}}>
                {row.no}
              </span>
            ) : (
              <span style={{width: 26, height: 26, border: `4px solid ${palette.ink}`, background: cssGradient(palette.accent), flexShrink: 0}} />
            )}
            <span style={{fontSize: 46, fontWeight: 800, letterSpacing: '-0.02em'}}>{row.label}</span>
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{block: CardBlock; palette: KineticPalette; opts?: BlockOpts}> = ({block, palette, opts}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = opts?.instant ? hardAt(frame, block.at) : springAt(frame, fps, block.at, 14, 250);
  const accent = block.accent;
  return (
    <div
      style={{
        position: 'relative',
        marginTop: 30,
        background: cssGradient(accent ? palette.ink : palette.card, 'strong'),
        border: `4px solid ${accent ? palette.accent : palette.ink}`,
        boxShadow: accent ? `14px 14px 0 ${palette.accent}` : `12px 12px 0 ${palette.ink}`,
        padding: '30px 38px 34px',
        transform: 'rotate(-0.7deg)',
        ...stamp(s, 'left center', block, frame, fps),
      }}
    >
      {block.head ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.12em',
            opacity: accent ? 0.7 : 1,
            ...textGradient(accent ? palette.paper : palette.ink),
          }}
        >
          <span>{block.head[0]}</span>
          {block.head[1] ? <span>{block.head[1]}</span> : null}
        </div>
      ) : null}
      {block.big ? (
        <div style={{position: 'relative', display: 'inline-block', marginTop: 14}}>
          <span style={{fontSize: 150, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 0.9, ...textGradient(accent ? palette.paper : palette.ink)}}>
            {block.big.value}
          </span>
          {block.big.unit ? <span style={{fontSize: 76, letterSpacing: '-0.03em', ...textGradient(accent ? palette.paper : palette.ink)}}> {block.big.unit}</span> : null}
          {block.big.strike ? <Strike s={s} color={accent ? palette.accent : palette.accentBright} height={18} top="50%" /> : null}
        </div>
      ) : null}
      {block.foot ? (
        <div style={{marginTop: 8, fontFamily: MONO, fontSize: 30, fontWeight: 700, ...textGradient(block.footColor === 'accent' ? palette.accentBright : accent ? palette.accentBright : palette.inkSoft)}}>
          {block.foot}
        </div>
      ) : null}
    </div>
  );
};

const Stamp: React.FC<{block: StampBlock; palette: KineticPalette}> = ({block, palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = springAt(frame, fps, block.at, 11, 280);
  const size = block.size ?? 104;
  const hidden = block.showAt !== undefined && frame < block.showAt;
  return (
    <div style={{position: 'absolute', left: block.left, top: block.top, opacity: hidden ? 0 : 1, ...stamp(s, 'left center', block, frame, fps)}}>
      {block.mono ? (
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            border: `7px solid ${palette.ink}`,
            ...textGradient(palette.ink),
            fontWeight: 800,
            fontFamily: MONO,
            fontSize: 54,
            lineHeight: 1,
            letterSpacing: '0.02em',
            padding: '8px 20px 6px',
            whiteSpace: 'nowrap',
            transform: 'rotate(2deg)',
          }}
        >
          {block.text}
        </div>
      ) : (
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            border: `9px solid ${block.accent ? palette.accent : palette.ink}`,
            background: cssGradient(block.accent ? palette.paper : 'transparent'),
            fontWeight: 800,
            fontSize: size,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            padding: '6px 24px 10px',
            whiteSpace: 'nowrap',
            boxShadow: `10px 10px 0 ${palette.ink}`,
            transform: `rotate(${block.rotate ?? -3}deg)`,
          }}
        >
          <span style={textGradient(block.accent ? palette.accent : palette.ink)}>{block.text}</span>
        </div>
      )}
    </div>
  );
};

/* ------------------------------ Beat renderer ------------------------------ */

/** `custom` slot: renders author JSX, applies verbs so bespoke visuals can
 *  drift/pulse with everything else. A pinned `at` hides it until its time. */
const CustomSlot: React.FC<{render: React.ReactNode; verb?: Verb; at?: number}> = ({render, verb, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const hidden = at !== undefined && frame < at;
  return <div style={{opacity: hidden ? 0 : 1, ...verbStyle(frame, fps, verb)}}>{render}</div>;
};

/** Renders one beat's body layout (also used by custom wrappers that need
 *  stage-level control around the beat sequences). */
export const BeatView: React.FC<{beat: Beat; palette: KineticPalette; total: number; index: number; look?: KineticLook}> = ({beat, palette, total, index, look: lookProp}) => {
  const look = lookProp ?? reportLook(palette);
  const L = KINETIC_LAYOUTS[beat.layout ?? 'column'];
  const g = look.grid;
  const opts: BlockOpts = {scale: look.typeScale, instant: look.entrance === 'hard', align: g.align};
  return (
    <Stage
      palette={look.palette}
      padTop={beat.layout ? L.padTop : g.padTop}
      padSide={beat.layout ? L.padSide : g.padSide}
      padBottom={beat.layout ? L.padBottom : g.padBottom}
      align={g.align}
    >
      {beat.label && beat.chrome !== false ? (
        <SceneChrome label={beat.label} no={beat.no ?? String(index + 1).padStart(2, '0') + ' / ' + total} palette={look.palette} variant={look.header} />
      ) : null}
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: beat.layout ? L.justify : g.justify}}>
        {beat.body.map((block, i) => {
          switch (block.kind) {
            case 'head':
              return <Head key={i} block={block} palette={look.palette} opts={opts} />;
            case 'type':
              return <Type key={i} block={block} palette={look.palette} />;
            case 'kicker':
              return <Kicker key={i} block={block} palette={look.palette} opts={opts} />;
            case 'lines':
              return <Lines key={i} block={block} palette={look.palette} opts={opts} />;
            case 'rows':
              return <Rows key={i} block={block} palette={look.palette} opts={opts} />;
            case 'card':
              return <Card key={i} block={block} palette={look.palette} opts={opts} />;
            case 'stamp':
              return <Stamp key={i} block={block} palette={look.palette} />;
            case 'custom':
              return <CustomSlot key={i} render={block.render} verb={block} at={block.at} />;
            default:
              return null;
          }
        })}
      </div>
    </Stage>
  );
};

/* --------------------------- The generic renderer --------------------------- */

export const Kinetic: React.FC<KineticProps> = ({
  beats,
  palette,
  look: lookProp,
  sfx = [],
  audio,
  audioVolume = 0.9,
  words,
  captionsHiddenFrom,
  captionsWordsPerLine = 4,
  captionsBottom: captionsBottomProp,
  captionsTextSize: captionsTextSizeProp,
}) => {
  const look = lookProp ?? reportLook(palette);
  const S = look.palette.S ?? ((sec: number) => Math.round(sec * 30));
  const frame = useCurrentFrame();
  const hideCaptions = captionsHiddenFrom !== undefined && frame >= S(captionsHiddenFrom);

  return (
    <AbsoluteFill style={{background: cssGradient(look.palette.paper, 'strong')}}>
      <PaperStage palette={look.palette} background={look.background} />
      {beats.map((b, i) => (
        <Sequence key={i} from={S(b.start)} durationInFrames={S(b.end - b.start)}>
          <BeatView beat={b} palette={look.palette} look={look} total={beats.length} index={i} />
        </Sequence>
      ))}
      {audio ? <Audio src={staticFile(audio)} volume={audioVolume} /> : null}
      {sfx.map((c, i) => (
        <SfxCue key={i} at={S(c.at)} name={c.name} volume={c.volume} />
      ))}
      {words ? (
        <KaraokeCaption
          words={words}
          wordsPerLine={captionsWordsPerLine}
          bottom={captionsBottomProp ?? look.caption.bottom}
          textSize={captionsTextSizeProp ?? look.caption.textSize}
          highlightColor={look.palette.accent}
          baseColor={look.palette.ink}
          textShadow="none"
          hidden={hideCaptions}
        />
      ) : null}
      <GradientDefs />
    </AbsoluteFill>
  );
};
