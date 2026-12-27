/**
 * "Why ghosts are different in every country?" — 30 s vertical folklore explainer.
 * 1080x1920 @ 30fps, 915 frames.
 *
 * Design reference: woodcut folk-tale plate / letterpress night print — indigo
 * night, cream paper type, ONE amber accent (the moon). A painted-style
 * storyteller (Maud) sits bottom-left in the animeStudio scene; three
 * shadow-puppet ghosts (yūrei / la Catrina / a banshee) are hand-drawn SVG
 * overlays composited in front of the moon, the ghost's own "paper screen".
 * Karaoke captions ride the floor band below the ground line.
 */
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ToonComposition} from '@anime-studio/remotion';
import type {SceneAssets, SceneDoc} from '@anime-studio/core';
import sceneJson from '../toon/ghosts.scene.json';
import maudJson from '../toon/maud.toon.json';
import {theme} from '../theme';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import narrationJson from '../../public/narration/ghosts/narration.json';

const narration = narrationJson as Narration;
const ghostsScene = sceneJson as unknown as SceneDoc;
const ghostsAssets: SceneAssets = {
  characters: {maud: maudJson as unknown as SceneAssets['characters'][string]},
};

/* -------------------------------- palette --------------------------------- */

const NIGHT = '#161a26'; // sky ink
const DEEP = '#0e1119'; // panel / night ink
const PAPER = '#efe5cd'; // cream
const AMBER = '#e3a23a'; // the one accent (the moon)
const GHOST = '#f1e8d2'; // ghost cream
const MONO = "'DejaVu Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Spring that stays at 0 before its start frame. */
const springAt = (frame: number, fps: number, at: number, damping = 14, stiffness = 240) => {
  if (frame < at) return 0;
  return spring({frame: frame - at, fps, config: {damping, stiffness, mass: 0.7}});
};

/** Hard pop-in: no fade, quick scale settle. 0 before `at`. */
const pop = (s: number, min = 0.86): {opacity: number; transform: string} => ({
  opacity: s > 0 ? 1 : 0,
  transform: `scale(${interpolate(s, [0, 1], [min, 1])} ) translateY(${interpolate(s, [0, 1], [18, 0])}px)`,
});

/** A small mono kicker row: amber square + uppercase tracking. */
const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
    <span style={{width: 18, height: 18, background: AMBER, flexShrink: 0}} />
    <span
      style={{
        fontFamily: MONO,
        fontSize: 26,
        fontWeight: 700,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: color ?? PAPER,
        opacity: 0.85,
      }}
    >
      {children}
    </span>
  </div>
);

/* ------------------------- shadow-puppet ghosts -------------------------- */

const GhostSvg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 420 780" style={{width: '100%', height: '100%', overflow: 'visible'}} fill="none">
    {children}
  </svg>
);

/** Japanese yūrei: pale kimono, long ink hair, no feet — the hem floats. */
const Yurei: React.FC = () => (
  <GhostSvg>
    <path
      d="M150 152 C110 162 74 220 64 320 L70 470 C92 482 120 476 140 460 L142 560 C132 640 118 690 104 728 C130 750 165 726 210 742 C255 726 290 750 316 728 C302 690 288 640 278 560 L280 460 C300 476 328 482 350 470 L356 320 C346 220 310 162 270 152 C250 140 170 140 150 152 Z"
      fill={GHOST}
      stroke={NIGHT}
      strokeWidth={8}
      strokeLinejoin="round"
    />
    <path d="M112 250 C106 320 106 380 112 430" stroke={NIGHT} strokeWidth={5} strokeLinecap="round" />
    <path d="M308 250 C314 320 314 380 308 430" stroke={NIGHT} strokeWidth={5} strokeLinecap="round" />
    <path d="M176 154 L210 240 L244 154" stroke={NIGHT} strokeWidth={8} strokeLinejoin="round" />
    <path d="M190 154 L210 208 L230 154" stroke={NIGHT} strokeWidth={5} strokeLinejoin="round" />
    <rect x="138" y="376" width="144" height="48" fill="#cdc2a8" stroke={NIGHT} strokeWidth={7} />
    <circle cx="210" cy="400" r="12" fill="#cdc2a8" stroke={NIGHT} strokeWidth={6} />
    <path d="M88 462 C70 478 70 512 88 522 C106 516 110 484 100 464 Z" fill={GHOST} stroke={NIGHT} strokeWidth={7} />
    <path d="M332 462 C350 478 350 512 332 522 C314 516 310 484 320 464 Z" fill={GHOST} stroke={NIGHT} strokeWidth={7} />
    <rect x="194" y="128" width="32" height="30" fill={GHOST} stroke={NIGHT} strokeWidth={7} />
    <ellipse cx="210" cy="88" rx="52" ry="58" fill={GHOST} stroke={NIGHT} strokeWidth={8} />
    <path
      d="M210 20 C140 20 124 80 128 150 C124 300 118 480 100 640 C122 660 148 646 158 620 C166 460 166 300 170 186 L250 186 C254 300 254 460 262 620 C272 646 298 660 320 640 C302 480 296 300 292 150 C296 80 280 20 210 20 Z"
      fill="#11131a"
      stroke={NIGHT}
      strokeWidth={8}
      strokeLinejoin="round"
    />
    <ellipse cx="194" cy="94" rx="6" ry="9" fill={PAPER} />
    <ellipse cx="226" cy="94" rx="6" ry="9" fill={PAPER} />
    <path d="M202 122 Q210 126 218 122" stroke={PAPER} strokeWidth={4} strokeLinecap="round" />
    <path d="M210 26 L240 52 L180 52 Z" fill={GHOST} stroke={NIGHT} strokeWidth={7} strokeLinejoin="round" />
  </GhostSvg>
);

/** Mexican Day of the Dead: la Catrina — wide-brim hat, marigolds, skull, gown. */
const Catrina: React.FC = () => (
  <GhostSvg>
    {/* gown */}
    <path
      d="M166 264 C148 300 150 380 158 434 C128 520 92 624 70 728 C110 752 170 730 210 746 C250 730 310 752 350 728 C328 624 292 520 262 434 C270 380 272 300 254 264 C236 278 184 278 166 264 Z"
      fill="#1b2130"
      stroke={NIGHT}
      strokeWidth={8}
      strokeLinejoin="round"
    />
    <path d="M112 560 C145 590 178 590 210 572 C242 590 275 590 308 560" stroke={PAPER} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M96 712 C130 730 170 714 210 730 C250 714 290 730 324 712" stroke={PAPER} strokeWidth={6} fill="none" strokeLinecap="round" />
    {/* spine + ribcage */}
    <path d="M210 238 L210 262" stroke={PAPER} strokeWidth={12} strokeLinecap="round" />
    {[296, 314, 332, 350].map((y, i) => (
      <path key={i} d={`M182 ${y} Q210 ${y + 14} 238 ${y}`} stroke={PAPER} strokeWidth={5} fill="none" strokeLinecap="round" />
    ))}
    {/* bone arms: raised waving left, resting right */}
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M166 288 C118 318 100 300 100 240" stroke={NIGHT} strokeWidth={26} />
      <path d="M166 288 C118 318 100 300 100 240" stroke={GHOST} strokeWidth={13} />
      <circle cx="100" cy="230" r="17" fill={GHOST} stroke={NIGHT} strokeWidth={8} />
      <path d="M254 288 C306 340 318 380 322 448" stroke={NIGHT} strokeWidth={26} />
      <path d="M254 288 C306 340 318 380 322 448" stroke={GHOST} strokeWidth={13} />
      <circle cx="324" cy="460" r="16" fill={GHOST} stroke={NIGHT} strokeWidth={8} />
    </g>
    {/* skull + jaw */}
    <ellipse cx="210" cy="170" rx="46" ry="50" fill={GHOST} stroke={NIGHT} strokeWidth={8} />
    <rect x="188" y="204" width="44" height="30" rx="10" fill={GHOST} stroke={NIGHT} strokeWidth={7} />
    <circle cx="190" cy="164" r="14" fill={NIGHT} />
    <circle cx="230" cy="164" r="14" fill={NIGHT} />
    <circle cx="194" cy="160" r="4" fill={AMBER} />
    <circle cx="234" cy="160" r="4" fill={AMBER} />
    <path d="M210 184 L200 198 L220 198 Z" fill={NIGHT} />
    <path d="M192 218 H228" stroke={NIGHT} strokeWidth={4} strokeLinecap="round" />
    <path d="M202 212 V224 M214 214 V226" stroke={NIGHT} strokeWidth={3} />
    {/* neck vertebrae */}
    {[238, 246, 254].map((y) => (
      <rect key={y} x="201" y={y} width="18" height="7" fill={GHOST} stroke={NIGHT} strokeWidth={4} />
    ))}
    {/* hat */}
    <rect x="164" y="34" width="92" height="66" rx="14" fill="#1b2130" stroke={NIGHT} strokeWidth={8} />
    <ellipse cx="210" cy="102" rx="132" ry="27" fill="#1b2130" stroke={NIGHT} strokeWidth={8} />
    <rect x="164" y="88" width="92" height="15" fill={AMBER} stroke={NIGHT} strokeWidth={5} />
    <circle cx="150" cy="94" r="15" fill={AMBER} stroke={NIGHT} strokeWidth={5} />
    <circle cx="150" cy="94" r="6" fill="#c4822b" />
    <circle cx="272" cy="98" r="13" fill={AMBER} stroke={NIGHT} strokeWidth={5} />
    <circle cx="272" cy="98" r="5" fill="#c4822b" />
  </GhostSvg>
);

/** Irish banshee: grey-cream hooded cloak, wailing mouth, streaming hair, arcs. */
const Banshee: React.FC<{frame: number; ringsOnly?: boolean}> = ({frame, ringsOnly = false}) => {
  // Three wail rings pulsing out from the open mouth (local loop, 40 frames).
  const rings = [0, 1, 2].map((i) => {
    const p = ((frame + i * 14) % 42) / 42;
    const r = 44 + p * 96;
    const sx = 251 - r * Math.cos((48 * Math.PI) / 180);
    const sy = 130 - r * Math.sin((48 * Math.PI) / 180);
    return (
      <path
        key={i}
        d={`M ${sx} ${sy} Q ${251 - r * 1.45} 130 ${sx} ${130 + (130 - sy) * 2}`}
        stroke={AMBER}
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
        opacity={Math.max(0, 1 - p) * 0.9}
      />
    );
  });
  return (
    <GhostSvg>
      {!ringsOnly && (
        <>
      <path
        d="M250 26 C300 40 330 110 336 210 C356 360 378 540 388 720 C340 746 290 724 248 740 C204 724 150 746 92 720 C104 540 120 360 140 210 C148 130 190 50 250 26 Z"
        fill="#c9c3b2"
        stroke={NIGHT}
        strokeWidth={8}
        strokeLinejoin="round"
      />
      <path d="M186 300 C176 460 170 600 168 716" stroke={NIGHT} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M314 300 C320 460 324 600 324 716" stroke={NIGHT} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx="248" cy="112" rx="46" ry="54" fill="#1b2130" stroke={NIGHT} strokeWidth={7} />
      <ellipse cx="250" cy="114" rx="32" ry="40" fill={GHOST} stroke={NIGHT} strokeWidth={6} />
      <path d="M234 104 Q240 99 246 104" stroke={NIGHT} strokeWidth={4} strokeLinecap="round" />
      <path d="M256 104 Q262 99 268 104" stroke={NIGHT} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx="251" cy="132" rx="10" ry="14" fill={NIGHT} />
      <ellipse cx="216" cy="122" rx="13" ry="19" fill={GHOST} stroke={NIGHT} strokeWidth={6} transform="rotate(-18 216 122)" />
      <ellipse cx="286" cy="122" rx="13" ry="19" fill={GHOST} stroke={NIGHT} strokeWidth={6} transform="rotate(18 286 122)" />
      <g stroke={PAPER} strokeWidth={7} strokeLinecap="round" fill="none">
        <path d="M278 84 C330 70 368 84 404 68" />
        <path d="M284 104 C334 98 370 112 410 104" />
        <path d="M280 124 C326 128 358 142 394 142" />
      </g>
        </>
      )}
      {rings}
    </GhostSvg>
  );
};

/* --------------------------- shared beat chrome --------------------------- */

/**
 * The type column. Left-aligned by default, right-aligned on `align='right'`
 * (the Mexico beat). Kicker → country name → term → gloss.
 */
const TypeBlock: React.FC<{
  index: string;
  country: string;
  term: string;
  gloss: string[];
  align?: 'left' | 'right';
  popAt: number;
  frame: number;
  fps: number;
}> = ({index, country, term, gloss, align = 'left', popAt, frame, fps}) => {
  const s = springAt(frame, fps, popAt, 13, 260);
  const glossS = springAt(frame, fps, popAt + 14, 13, 260);
  const alignStyle: React.CSSProperties =
    align === 'right'
      ? {alignItems: 'flex-end', textAlign: 'right'}
      : {alignItems: 'flex-start', textAlign: 'left'};
  return (
    <div style={{display: 'flex', flexDirection: 'column', ...alignStyle, fontFamily: theme.fonts.sans}}>
      <div {...pop(s)}>
        <Kicker>
          {index} · World folklore
        </Kicker>
      </div>
      <div
        style={{
          marginTop: 10,
          fontSize: 152,
          fontWeight: 800,
          letterSpacing: '-0.045em',
          lineHeight: 0.95,
          color: PAPER,
          whiteSpace: 'nowrap',
          ...pop(s),
        }}
      >
        {country}
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: MONO,
          fontSize: 44,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: AMBER,
          ...pop(s),
        }}
      >
        {term}
      </div>
      <div
        style={{
          marginTop: 26,
          maxWidth: 520,
          fontSize: 48,
          fontWeight: 600,
          letterSpacing: '-0.015em',
          lineHeight: 1.16,
          color: PAPER,
          ...pop(glossS),
          opacity: glossS > 0 ? 0.92 : 0,
        }}
      >
        {gloss.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    </div>
  );
};

/* --------------------------------- beats ---------------------------------- */

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // Headline is already up on frame 0 (spring pre-rolled) so the hook reads on
  // the very first frame; the underline draws in, then the triptych pops.
  const sHead = springAt(frame, fps, -6, 13, 260);
  const sUnder = interpolate(frame, [14, 26], [0, 1], CLAMP);
  const panels: {render: React.ReactNode; label: string; at: number}[] = [
    {render: <Yurei />, label: 'Japan', at: 6},
    {render: <Catrina />, label: 'Mexico', at: 14},
    {render: <Banshee frame={frame} />, label: 'Ireland', at: 22},
  ];
  return (
    <div style={{position: 'absolute', left: 64, top: 96, fontFamily: theme.fonts.sans, color: PAPER}}>
      <Kicker>A 30-second field note</Kicker>
      <div
        style={{
          marginTop: 14,
          fontSize: 92,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          lineHeight: 0.95,
          ...pop(sHead),
        }}
      >
        EVERY COUNTRY
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 128,
          fontWeight: 800,
          letterSpacing: '-0.055em',
          lineHeight: 0.92,
          position: 'relative',
          ...pop(sHead),
        }}
      >
        HAS <span style={{color: AMBER}}>GHOSTS.</span>
        <span
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: -14,
            height: 10,
            background: AMBER,
            transformOrigin: 'left center',
            transform: `scaleX(${sUnder})`,
          }}
        />
      </div>
      {/* triptych: the three ghosts as shadow-puppet plates (3×230 + 2×90 gaps = 870, centred) */}
      {/* parent is at left:64, so 41 puts the 870px row at x=105, centred in 1080 */}
      <div style={{position: 'absolute', left: 41, top: 344, width: 870}}>
        {panels.map((p, i) => {
          const s = springAt(frame, fps, p.at, 14, 240);
          const bob = Math.sin((frame + i * 20) * 0.09) * 5;
          return (
            <div
              key={p.label}
              style={{position: 'absolute', left: i * 320, width: 230, ...pop(s, 0.8)}}
            >
              <svg viewBox="0 0 230 340" style={{width: '100%', height: 'auto'}}>
                <path
                  d="M0 340 L0 118 A115 115 0 0 1 230 118 L230 340 Z"
                  fill={DEEP}
                  fillOpacity="0.85"
                  stroke={PAPER}
                  strokeOpacity="0.35"
                  strokeWidth="3"
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 30,
                  width: 158,
                  height: 290,
                  marginLeft: -79,
                  transform: `translateY(${bob}px)`,
                }}
              >
                {p.render}
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 316,
                  textAlign: 'center',
                  fontFamily: MONO,
                  fontSize: 24,
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: PAPER,
                  opacity: 0.8,
                }}
              >
                {p.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const JapanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sGhost = springAt(frame, fps, 4, 13, 250);
  const bob = Math.sin(frame * 0.08) * 6;
  // "Move house — it stays behind" (local ~100): the hem gives a small lift.
  const drift = interpolate(frame, [100, 112], [0, -14], CLAMP);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
      <div style={{position: 'absolute', left: 64, top: 92}}>
        <TypeBlock
          index="01"
          country="JAPAN"
          term="Yūrei"
          gloss={['a ghost tied', 'to one place']}
          popAt={4}
          frame={frame}
          fps={fps}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 600,
          top: 420,
          width: 380,
          height: 706,
          ...pop(sGhost, 0.84),
          transform: `translateY(${bob + drift}px)`,
        }}
      >
        <Yurei />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 620,
          top: 1152,
          fontFamily: MONO,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: '0.1em',
          color: PAPER,
          ...pop(springAt(frame, fps, 100, 12, 240)),
          opacity: frame >= 100 ? 0.7 : 0,
        }}
      >
        NO FEET — IT FLOATS
      </div>
    </div>
  );
};

const MexicoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sGhost = springAt(frame, fps, 4, 13, 250);
  const sway = Math.sin(frame * 0.16) * 3.2;
  const hop = Math.abs(Math.sin(frame * 0.24)) * -6;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
      <div style={{position: 'absolute', right: 64, top: 92, maxWidth: 520}}>
        <TypeBlock
          index="02"
          country="MEXICO"
          term="Día de Muertos"
          gloss={['the dead visit home,', 'one night a year']}
          align="right"
          popAt={4}
          frame={frame}
          fps={fps}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 404,
          top: 420,
          width: 380,
          height: 706,
          ...pop(sGhost, 0.84),
          transform: `translateY(${hop}px) rotate(${sway}deg)`,
          transformOrigin: 'center 80%',
        }}
      >
        <Catrina />
      </div>
    </div>
  );
};

const IrelandScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // "You hear her singing" starts at local ~71 (abs 19.58 s): the figure only
  // appears with the voice — before that, just the wail rings in the dark.
  const sGhost = springAt(frame, fps, 71, 12, 260);
  const bob = Math.sin(frame * 0.09) * 5;
  const shown = frame >= 71;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
      <div style={{position: 'absolute', left: 64, top: 92}}>
        <TypeBlock
          index="03"
          country="IRELAND"
          term="Banshee"
          gloss={['a death announced', 'by a voice']}
          popAt={4}
          frame={frame}
          fps={fps}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 590,
          top: 410,
          width: 380,
          height: 706,
          ...pop(sGhost, 0.84),
          transform: `translateY(${bob}px)`,
        }}
      >
        <Banshee frame={frame} ringsOnly={!shown} />
      </div>
      {!shown && (
        <div
          style={{
            position: 'absolute',
            left: 590,
            top: 410,
            width: 380,
            height: 706,
            opacity: 0.9,
          }}
        >
          <svg viewBox="0 0 420 780" style={{width: '100%', height: '100%', overflow: 'visible'}}>
            {(() => {
              const rings = [0, 1, 2].map((i) => {
                const p = ((frame + i * 14) % 42) / 42;
                const r = 44 + p * 96;
                const sx = 251 - r * Math.cos((48 * Math.PI) / 180);
                const sy = 130 - r * Math.sin((48 * Math.PI) / 180);
                return (
                  <path
                    key={i}
                    d={`M ${sx} ${sy} Q ${251 - r * 1.45} 130 ${sx} ${130 + (130 - sy) * 2}`}
                    stroke={AMBER}
                    strokeWidth={7}
                    fill="none"
                    strokeLinecap="round"
                    opacity={Math.max(0, 1 - p) * 0.9}
                  />
                );
              });
              return rings;
            })()}
          </svg>
        </div>
      )}
    </div>
  );
};

const PayoffScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sHead = springAt(frame, fps, 4, 13, 260);
  const sUnder = interpolate(frame, [118, 132], [0, 1], CLAMP);
  const mini: {render: React.ReactNode; at: number}[] = [
    {render: <Yurei />, at: 12},
    {render: <Catrina />, at: 20},
    {render: <Banshee frame={frame} />, at: 28},
  ];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, fontFamily: theme.fonts.sans}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center'}}>
        <Kicker>World folklore</Kicker>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 150,
          textAlign: 'center',
          fontSize: 80,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: PAPER,
          ...pop(sHead),
        }}
      >
        IT'S WHAT THEY NEED
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 252,
          textAlign: 'center',
          fontSize: 122,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: PAPER,
          ...pop(sHead),
        }}
      >
        <span style={{color: AMBER}}>THE DEAD</span> FOR.
        <span
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -16,
            height: 10,
            width: '86%',
            marginLeft: '-43%',
            background: AMBER,
            transformOrigin: 'left center',
            transform: `scaleX(${sUnder})`,
          }}
        />
      </div>
      {/* the three ghosts, small, in a row — the world on one shelf */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, height: 300}}>
        {mini.map((m, i) => {
          const s = springAt(frame, fps, m.at, 14, 240);
          const bob = Math.sin((frame + i * 18) * 0.09) * 4;
          return (
            <div
              key={i}
              style={{position: 'absolute', left: 110 + i * 330, width: 190, height: 280, ...pop(s, 0.85)}}
            >
              <div style={{position: 'absolute', inset: 0, transform: `translateY(${bob}px)`}}>
                {m.render}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------- composition ------------------------------ */

export const Ghosts: React.FC = () => {
  const frame = useCurrentFrame();
  // The payoff headline types out the final line; the karaoke band would just
  // duplicate it, so hide it on the payoff card.
  const onPayoff = frame >= 750;

  return (
    <AbsoluteFill style={{backgroundColor: NIGHT}}>
      {/* Maud + night set */}
      <ToonComposition scene={ghostsScene} assets={ghostsAssets} />

      {/* beats, hard cuts */}
      <Sequence from={0} durationInFrames={166}>
        <HookScene />
      </Sequence>
      <Sequence from={166} durationInFrames={215}>
        <JapanScene />
      </Sequence>
      <Sequence from={381} durationInFrames={136}>
        <MexicoScene />
      </Sequence>
      <Sequence from={517} durationInFrames={233}>
        <IrelandScene />
      </Sequence>
      <Sequence from={750} durationInFrames={165}>
        <PayoffScene />
      </Sequence>

      {/* narration */}
      <Audio src={staticFile(narration.audio)} volume={0.9} />

      {/* sparse tonal SFX at the cuts and beats */}
      <SfxCue at={0} name="bass-hit" volume={0.5} />
      <SfxCue at={66} name="pop" volume={0.4} />
      <SfxCue at={166} name="whoosh" volume={0.36} />
      <SfxCue at={172} name="bass-hit" volume={0.42} />
      <SfxCue at={381} name="whoosh" volume={0.36} />
      <SfxCue at={386} name="pop" volume={0.46} />
      <SfxCue at={517} name="whoosh" volume={0.36} />
      <SfxCue at={587} name="shimmer" volume={0.36} />
      <SfxCue at={750} name="bass-hit" volume={0.5} />
      <SfxCue at={875} name="ding" volume={0.38} />

      <KaraokeCaption
        words={narration.words}
        wordsPerLine={4}
        bottom={300}
        textSize={58}
        highlightColor={AMBER}
        baseColor={PAPER}
        textShadow="none"
        hidden={onPayoff}
      />
    </AbsoluteFill>
  );
};

export default Ghosts;
