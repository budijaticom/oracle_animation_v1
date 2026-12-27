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

/** Spring that stays at 0 before its start frame (local to the sequence). */
export const springAt = (frame: number, fps: number, at: number, damping = 14, stiffness = 240) => {
  if (frame < at) return 0;
  return spring({frame: frame - at, fps, config: {damping, stiffness, mass: 0.7}});
};

/** Hard pop-in: no fade, quick rise + settle. 0 before `at`. */
export const stamp = (s: number, origin = 'left center'): React.CSSProperties => ({
  opacity: s > 0 ? 1 : 0,
  transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px) scale(${interpolate(
    s,
    [0, 1],
    [1.06, 1],
  )})`,
  transformOrigin: origin,
});

/* ------------------------------- Backgrounds -------------------------------- */

/** Cream paper, faint dot grid, registration corner ticks. */
export const PaperStage: React.FC<{palette: KineticPalette}> = ({palette}) => {
  const corners: [number, number, number, number][] = [
    [44, 44, 1, 1],
    [1036, 44, -1, 1],
    [44, 1876, 1, -1],
    [1036, 1876, -1, -1],
  ];
  return (
    <AbsoluteFill style={{backgroundColor: palette.paper}}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(26,23,18,0.09) 1.3px, transparent 1.4px)',
          backgroundSize: '11px 11px',
          opacity: 0.5,
        }}
      />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {corners.map(([x, y, dx, dy], i) => (
          <g key={i} stroke={palette.ink} strokeWidth="2" opacity="0.35">
            <line x1={x} y1={y} x2={x + 28 * dx} y2={y} />
            <line x1={x} y1={y} x2={x} y2={y + 28 * dy} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** The safe-area frame: top/side/bottom padding, left-aligned column. */
export const Stage: React.FC<{
  children: React.ReactNode;
  palette: KineticPalette;
  padTop?: number;
  padSide?: number;
  padBottom?: number;
}> = ({children, palette, padTop = 188, padSide = 76, padBottom = 420}) => (
  <AbsoluteFill
    style={{
      padding: `${padTop}px ${padSide}px ${padBottom}px`,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: palette.sans,
      color: palette.ink,
    }}
  >
    {children}
  </AbsoluteFill>
);

/* ------------------------------ Shared chrome ------------------------------ */

export const SceneChrome: React.FC<{label: string; no: string; palette: KineticPalette}> = ({
  label,
  no,
  palette,
}) => (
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
    <span>{label}</span>
    <span>{no}</span>
  </div>
);

export const Badge: React.FC<{children: React.ReactNode; palette: KineticPalette}> = ({children, palette}) => (
  <span
    style={{
      display: 'inline-block',
      background: palette.accent,
      color: palette.paper,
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
    {children}
  </span>
);

export const KickerRow: React.FC<{badge?: string; children: React.ReactNode; palette: KineticPalette}> = ({
  badge,
  children,
  palette,
}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
    {badge ? <Badge palette={palette}>{badge}</Badge> : <span style={{width: 20, height: 20, background: palette.accent}} />}
    <span
      style={{
        fontFamily: MONO,
        fontSize: 26,
        fontWeight: 700,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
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
      background: color,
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

export interface CardBlock {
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

export interface StampBlock {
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
  | {kind: 'head'; text: string; at?: number; size?: number; accent?: boolean; mt?: number}
  | {kind: 'kicker'; text: string; badge?: string; at?: number; mb?: number}
  | {kind: 'lines'; items: LineItem[]}
  | {kind: 'rows'; rows: RowItem[]; noColor?: boolean}
  | CardBlock
  | StampBlock
  | {kind: 'custom'; render: React.ReactNode};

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
}

export interface KineticSfx {
  at: number; // seconds
  name: string;
  volume: number;
}

export interface KineticProps {
  beats: Beat[];
  palette: KineticPalette;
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

const Head: React.FC<{block: Extract<BodyBlock, {kind: 'head'}>; palette: KineticPalette}> = ({block, palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = springAt(frame, fps, block.at ?? 0, 13, 250);
  const size = block.size ?? 66;
  return (
    <div style={{fontSize: size, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, marginTop: block.mt, ...stamp(s)}}>
      {block.accent ? <span style={{color: palette.accent}}>{block.text}</span> : block.text}
    </div>
  );
};

const Kicker: React.FC<{block: Extract<BodyBlock, {kind: 'kicker'}>; palette: KineticPalette}> = ({block, palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = springAt(frame, fps, block.at ?? 0, 13, 250);
  return (
    <div style={{marginBottom: block.mb ?? 24, ...stamp(s, 'left center')}}>
      <KickerRow badge={block.badge} palette={palette}>
        {block.text}
      </KickerRow>
    </div>
  );
};

const Lines: React.FC<{block: Extract<BodyBlock, {kind: 'lines'}>; palette: KineticPalette}> = ({block, palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexDirection: 'column'}}>
      {block.items.map((it, i) => {
        const s = springAt(frame, fps, it.at, 13, 250);
        return (
          <div key={i} style={{position: 'relative', ...stamp(s, 'left center')}}>
            <span
              style={{
                display: 'inline-block',
                fontSize: it.size,
                fontWeight: 800,
                letterSpacing: it.ls ?? '-0.05em',
                lineHeight: 0.92,
                color: it.accent ? palette.accent : undefined,
                opacity: it.dimAt && frame >= it.dimAt ? 0.42 : 1,
              }}
            >
              {it.text}
            </span>
            {it.strike ? (
              <Strike s={interpolate(frame, it.strike, [0, 1], {...CLAMP, easing: Easing.out(Easing.cubic)})} color={palette.accent} height={Math.max(12, it.size * 0.14)} />
            ) : null}
            {it.underline ? (
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: -8,
                  height: 10,
                  background: palette.accent,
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

const Rows: React.FC<{block: Extract<BodyBlock, {kind: 'rows'}>; palette: KineticPalette}> = ({block, palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 20, marginTop: 30}}>
      {block.rows.map((row, i) => {
        const s = springAt(frame, fps, row.at, 13, 250);
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              background: palette.card,
              border: `4px solid ${palette.ink}`,
              boxShadow: `8px 8px 0 ${palette.ink}`,
              padding: '18px 26px 16px',
              ...stamp(s, 'left center'),
            }}
          >
            {row.no ? (
              <span style={{fontFamily: MONO, fontSize: 34, fontWeight: 700, color: block.noColor === false ? palette.inkSoft : palette.accent, width: 50}}>
                {row.no}
              </span>
            ) : (
              <span style={{width: 26, height: 26, border: `4px solid ${palette.ink}`, background: palette.accent, flexShrink: 0}} />
            )}
            <span style={{fontSize: 46, fontWeight: 800, letterSpacing: '-0.02em'}}>{row.label}</span>
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{block: CardBlock; palette: KineticPalette}> = ({block, palette}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = springAt(frame, fps, block.at, 14, 250);
  const accent = block.accent;
  return (
    <div
      style={{
        position: 'relative',
        marginTop: 30,
        background: accent ? palette.ink : palette.card,
        color: accent ? palette.paper : palette.ink,
        border: `4px solid ${accent ? palette.accent : palette.ink}`,
        boxShadow: accent ? `14px 14px 0 ${palette.accent}` : `12px 12px 0 ${palette.ink}`,
        padding: '30px 38px 34px',
        transform: 'rotate(-0.7deg)',
        ...stamp(s, 'left center'),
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
          }}
        >
          <span>{block.head[0]}</span>
          {block.head[1] ? <span>{block.head[1]}</span> : null}
        </div>
      ) : null}
      {block.big ? (
        <div style={{position: 'relative', display: 'inline-block', marginTop: 14}}>
          <span style={{fontSize: 150, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 0.9, color: accent ? palette.paper : palette.ink}}>
            {block.big.value}
          </span>
          {block.big.unit ? <span style={{fontSize: 76, letterSpacing: '-0.03em'}}> {block.big.unit}</span> : null}
          {block.big.strike ? <Strike s={s} color={accent ? palette.accent : palette.accentBright} height={18} top="50%" /> : null}
        </div>
      ) : null}
      {block.foot ? (
        <div style={{marginTop: 8, fontFamily: MONO, fontSize: 30, fontWeight: 700, color: block.footColor === 'accent' ? palette.accentBright : accent ? palette.accentBright : palette.inkSoft}}>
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
    <div style={{position: 'absolute', left: block.left, top: block.top, opacity: hidden ? 0 : 1, ...stamp(s, 'left center')}}>
      {block.mono ? (
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            border: `7px solid ${palette.ink}`,
            color: palette.ink,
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
            background: block.accent ? palette.paper : 'transparent',
            color: block.accent ? palette.accent : undefined,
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
          {block.text}
        </div>
      )}
    </div>
  );
};

/* ------------------------------ Beat renderer ------------------------------ */

const BeatView: React.FC<{beat: Beat; palette: KineticPalette; total: number; index: number}> = ({beat, palette, total, index}) => {
  const S = palette.S ?? ((sec: number) => Math.round(sec * 30));
  return (
    <Stage palette={palette}>
      {beat.label ? <SceneChrome label={beat.label} no={beat.no ?? String(index + 1).padStart(2, '0') + ' / ' + total} palette={palette} /> : null}
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {beat.body.map((block, i) => {
          switch (block.kind) {
            case 'head':
              return <Head key={i} block={block} palette={palette} />;
            case 'kicker':
              return <Kicker key={i} block={block} palette={palette} />;
            case 'lines':
              return <Lines key={i} block={block} palette={palette} />;
            case 'rows':
              return <Rows key={i} block={block} palette={palette} />;
            case 'card':
              return <Card key={i} block={block} palette={palette} />;
            case 'stamp':
              return <Stamp key={i} block={block} palette={palette} />;
            case 'custom':
              return <div key={i}>{block.render}</div>;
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
  sfx = [],
  audio,
  audioVolume = 0.9,
  words,
  captionsHiddenFrom,
  captionsWordsPerLine = 4,
  captionsBottom = 330,
  captionsTextSize = 62,
}) => {
  const S = palette.S ?? ((sec: number) => Math.round(sec * 30));
  const frame = useCurrentFrame();
  const hideCaptions = captionsHiddenFrom !== undefined && frame >= S(captionsHiddenFrom);

  return (
    <AbsoluteFill style={{backgroundColor: palette.paper}}>
      <PaperStage palette={palette} />
      {beats.map((b, i) => (
        <Sequence key={i} from={S(b.start)} durationInFrames={S(b.end - b.start)}>
          <BeatView beat={b} palette={palette} total={beats.length} index={i} />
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
          bottom={captionsBottom}
          textSize={captionsTextSize}
          highlightColor={palette.accent}
          baseColor={palette.ink}
          textShadow="none"
          hidden={hideCaptions}
        />
      ) : null}
    </AbsoluteFill>
  );
};
