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
import {theme} from '../theme';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import narrationJson from '../../public/narration/whyagents/narration.json';

const narration = narrationJson as Narration;

/**
 * "Why AI agents are getting smarter fast" — 30s vertical explainer.
 * 1080x1920 @ 30fps, 900 frames.
 *
 * Design reference: 1970s technical report / risograph print — cream paper,
 * black ink, ONE accent (signal red), hard offset shadows, mono figure labels.
 * Scenes are aligned to the narration word timings in
 * public/narration/whyagents/narration.json (voice: en-US-AndrewNeural).
 */

const PAPER = '#efe6d4';
const PAPER_DEEP = '#e5d9c0';
const CARD = '#f7f0e1';
const INK = '#191713';
const RED = '#e23d1f';
const RED_BRIGHT = '#ff5b36';
const INK_SOFT = 'rgba(25,23,19,0.55)';
const HAIRLINE = 'rgba(25,23,19,0.22)';
const MONO = "'DejaVu Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Spring that stays at 0 before its start frame. */
const springAt = (frame: number, fps: number, at: number, damping = 14, stiffness = 240) => {
  if (frame < at) return 0;
  return spring({frame: frame - at, fps, config: {damping, stiffness, mass: 0.7}});
};

/** Stamp-in style: hard appearance (no fade), quick scale + rise. */
const stamp = (s: number, origin = 'left center'): React.CSSProperties => ({
  opacity: s > 0 ? 1 : 0,
  transform: `translateY(${interpolate(s, [0, 1], [44, 0])}px) scale(${interpolate(
    s,
    [0, 1],
    [1.07, 1],
  )})`,
  transformOrigin: origin,
});

/* ------------------------------- Shared chrome ----------------------------- */

const PaperStage: React.FC = () => {
  const corners: [number, number, number, number][] = [
    [44, 44, 1, 1],
    [1036, 44, -1, 1],
    [44, 1876, 1, -1],
    [1036, 1876, -1, -1],
  ];
  return (
    <AbsoluteFill style={{backgroundColor: PAPER}}>
      {/* halftone dot texture */}
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(25,23,19,0.10) 1.3px, transparent 1.4px)',
          backgroundSize: '11px 11px',
          opacity: 0.5,
        }}
      />
      {/* printer crop marks */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{position: 'absolute', inset: 0}}
      >
        {corners.map(([x, y, dx, dy], i) => (
          <g key={i} stroke={INK} strokeWidth="2" opacity="0.35">
            <line x1={x} y1={y} x2={x + 28 * dx} y2={y} />
            <line x1={x} y1={y} x2={x} y2={y + 28 * dy} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill
    style={{
      padding: '200px 76px 420px',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: theme.fonts.sans,
      color: INK,
    }}
  >
    {children}
  </AbsoluteFill>
);

const SceneChrome: React.FC<{label: string; no: string}> = ({label, no}) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: `3px solid ${INK}`,
      paddingBottom: 16,
      marginBottom: 36,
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

const Badge: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span
    style={{
      display: 'inline-block',
      background: RED,
      color: PAPER,
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: 30,
      letterSpacing: '0.1em',
      padding: '10px 20px 8px',
      boxShadow: `5px 5px 0 ${INK}`,
      transform: 'rotate(-1.5deg)',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span
    style={{
      fontFamily: MONO,
      fontSize: 28,
      fontWeight: 700,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
    }}
  >
    {children}
  </span>
);

/* ------------------------------ 1. Hook: chatbot --------------------------- */

const HookChatbot: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 16, 230);
  const s2 = springAt(frame, fps, 8, 16, 230);
  const s3 = springAt(frame, fps, 20, 14, 230);
  const strike = interpolate(frame, [40, 52], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  const headline: React.CSSProperties = {
    fontSize: 150,
    fontWeight: 800,
    letterSpacing: '-0.05em',
    lineHeight: 0.9,
    whiteSpace: 'nowrap',
  };

  return (
    <Stage>
      <SceneChrome label="Field notes — AI agents" no="01 / 08" />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingBottom: 80,
        }}
      >
        <div style={{marginBottom: 30}}>
          <Kicker>What changed</Kicker>
        </div>
        <div style={{...headline, ...stamp(s1)}}>YOUR</div>
        <div style={{...headline, ...stamp(s2)}}>AI AGENT</div>
        <div
          style={{
            fontSize: 68,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            lineHeight: 0.95,
            marginTop: 16,
            opacity: frame >= 20 ? 1 : 0,
          }}
        >
          {"ISN'T JUST A"}
        </div>
        <div
          style={{
            position: 'relative',
            alignSelf: 'flex-start',
            marginTop: 10,
            opacity: frame >= 20 ? 1 : 0,
            transform: `scale(${interpolate(s3, [0, 1], [1.12, 1])})`,
            transformOrigin: 'left center',
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: 186,
              fontWeight: 800,
              letterSpacing: '-0.055em',
              lineHeight: 0.88,
              whiteSpace: 'nowrap',
            }}
          >
            CHATBOT.
          </span>
          <div
            style={{
              position: 'absolute',
              left: -12,
              top: '48%',
              height: 24,
              width: `${strike * 106}%`,
              background: RED,
              transform: 'rotate(-2.2deg)',
              transformOrigin: 'left center',
            }}
          />
        </div>
      </div>
    </Stage>
  );
};

/* ------------------------------ 2. Hook: fast ------------------------------ */

const HookFast: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 16, 230);
  const sBetter = springAt(frame, fps, 10, 16, 230);
  const sFast = springAt(frame, fps, 27, 11, 260);
  const arrow = interpolate(frame, [4, 32], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="The shape of it" no="02 / 08" />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingBottom: 40,
        }}
      >
        <div
          style={{
            fontSize: 86,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 0.95,
            ...stamp(s1),
          }}
        >
          {"IT'S GETTING"}
        </div>
        <div
          style={{
            fontSize: 232,
            fontWeight: 800,
            letterSpacing: '-0.06em',
            lineHeight: 0.86,
            whiteSpace: 'nowrap',
            ...stamp(sBetter),
          }}
        >
          BETTER
        </div>
        <div
          style={{
            alignSelf: 'flex-start',
            opacity: frame >= 27 ? 1 : 0,
            transform: `scale(${interpolate(sFast, [0, 1], [1.2, 1])}) rotate(-2.5deg)`,
            transformOrigin: 'left center',
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: 268,
              fontWeight: 800,
              letterSpacing: '-0.06em',
              lineHeight: 0.88,
              color: RED,
              whiteSpace: 'nowrap',
            }}
          >
            FAST.
          </span>
        </div>

        <svg
          viewBox="0 0 700 190"
          style={{width: 700, height: 190, marginTop: 34, alignSelf: 'flex-end'}}
        >
          <path
            d="M20 165 C 180 160, 250 128, 340 100 S 552 42, 636 26"
            fill="none"
            stroke={INK}
            strokeWidth="10"
            strokeLinecap="square"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - arrow}
          />
          <polygon points="672,18 608,12 634,70" fill={RED} opacity={arrow > 0.93 ? 1 : 0} />
        </svg>
      </div>
    </Stage>
  );
};

/* ------------------------------ 3. Three reasons --------------------------- */

const ThreeReasons: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s3 = springAt(frame, fps, 0, 12, 250);
  const sBox = springAt(frame, fps, 6, 13, 230);

  return (
    <Stage>
      <SceneChrome label="Why" no="03 / 08" />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingBottom: 140,
        }}
      >
        <div
          style={{
            fontSize: 640,
            fontWeight: 800,
            lineHeight: 0.78,
            letterSpacing: '-0.06em',
            color: RED,
            textShadow: `14px 14px 0 ${INK}`,
            transform: `scale(${interpolate(s3, [0, 1], [1.25, 1])})`,
            transformOrigin: 'left bottom',
          }}
        >
          3
        </div>
        <div
          style={{
            marginTop: 10,
            marginLeft: 34,
            background: INK,
            color: PAPER,
            padding: '18px 44px 6px',
            transform: `rotate(-3deg) translateX(${interpolate(sBox, [0, 1], [320, 0])}px)`,
            opacity: sBox > 0 ? 1 : 0,
            boxShadow: `10px 10px 0 ${RED}`,
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: 126,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            REASONS.
          </span>
        </div>
        <div style={{display: 'flex', gap: 18, marginTop: 52, marginLeft: 38}}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 32,
                height: 32,
                background: RED,
                border: `4px solid ${INK}`,
                opacity: frame >= 12 + i * 4 ? 1 : 0,
              }}
            />
          ))}
        </div>
      </div>
    </Stage>
  );
};

/* ------------------------------ 4. Reason 01: models ----------------------- */

const MODEL_BARS = [
  {year: "'23", h: 120, at: 24},
  {year: "'24", h: 220, at: 38},
  {year: "'25", h: 330, at: 52},
  {year: "'26", h: 430, at: 66},
];

const ModelsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const arrow = interpolate(frame, [72, 96], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="Reason 01 — The engine" no="04 / 08" />
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <Badge>01</Badge>
        <Kicker>The models underneath</Kicker>
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 144,
          fontWeight: 800,
          letterSpacing: '-0.055em',
          lineHeight: 0.88,
        }}
      >
        <div>STRONGER</div>
        <div>
          MODELS<span style={{color: RED}}>.</span>
        </div>
      </div>

      <div
        style={{
          marginTop: 30,
          background: PAPER_DEEP,
          border: `4px solid ${INK}`,
          boxShadow: `12px 12px 0 ${INK}`,
          padding: '22px 30px 10px',
          transform: 'rotate(-0.6deg)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: MONO,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: '0.12em',
            marginBottom: 4,
          }}
        >
          <span>CAPABILITY</span>
          <span style={{color: INK_SOFT}}>ILLUSTRATIVE</span>
        </div>
        <svg viewBox="0 0 820 520" style={{width: '100%', height: 'auto', display: 'block'}}>
          {/* baseline */}
          <line x1="20" y1="462" x2="800" y2="462" stroke={INK} strokeWidth="5" />
          {MODEL_BARS.map((bar, i) => {
            const s = springAt(frame, fps, bar.at, 13, 190);
            const h = bar.h * s;
            const x = 60 + i * (120 + 66);
            const y = 462 - h;
            const isLast = i === MODEL_BARS.length - 1;
            return (
              <g key={bar.year}>
                <rect
                  x={x}
                  y={y}
                  width={120}
                  height={h}
                  fill={isLast ? RED : CARD}
                  stroke={INK}
                  strokeWidth="5"
                />
                <text
                  x={x + 60}
                  y={504}
                  textAnchor="middle"
                  fontFamily={MONO}
                  fontSize="30"
                  fontWeight="700"
                  fill={INK}
                  opacity={frame >= bar.at ? 1 : 0}
                >
                  {bar.year}
                </text>
              </g>
            );
          })}
          {/* rising trend arrow */}
          <path
            d="M96 300 C 220 290, 300 250, 400 200 S 610 96, 742 44"
            fill="none"
            stroke={RED}
            strokeWidth="11"
            strokeLinecap="square"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - arrow}
          />
          <polygon points="784,28 712,22 742,90" fill={RED} opacity={arrow > 0.9 ? 1 : 0} />
        </svg>
      </div>
    </Stage>
  );
};

/* ------------------------------ 5. Reason 02: tools ------------------------ */

const TERMINAL_STEPS = [
  {label: 'WRITE', at: 10},
  {label: 'RUN', at: 88},
  {label: 'READ', at: 112},
  {label: 'RETRY', at: 136},
];

const ToolsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const typedFull = 'agent fix tests';
  const typed = typedFull.slice(0, Math.floor(interpolate(frame, [42, 64], [0, typedFull.length], CLAMP)));
  const activeStep = TERMINAL_STEPS.reduce((acc, step, i) => (frame >= step.at ? i : acc), -1);
  const sRun = springAt(frame, fps, 88, 16, 280);
  const sErr = springAt(frame, fps, 112, 12, 280);
  const sPatch = springAt(frame, fps, 136, 16, 280);
  const sPass = springAt(frame, fps, 148, 11, 280);

  return (
    <Stage>
      <SceneChrome label="Reason 02 — The hands" no="05 / 08" />
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <Badge>02</Badge>
        <Kicker>Agents use tools</Kicker>
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 144,
          fontWeight: 800,
          letterSpacing: '-0.055em',
          lineHeight: 0.9,
        }}
      >
        IT CAN ACT<span style={{color: RED}}>.</span>
      </div>

      <div
        style={{
          marginTop: 34,
          background: INK,
          color: PAPER,
          border: `4px solid ${INK}`,
          borderRadius: 18,
          boxShadow: `14px 14px 0 ${RED}`,
          transform: 'rotate(-0.7deg)',
          overflow: 'hidden',
          fontFamily: MONO,
        }}
      >
        {/* title bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0 26px',
            height: 64,
            borderBottom: '2px solid rgba(239,230,212,0.28)',
          }}
        >
          <div style={{display: 'flex', gap: 12}}>
            <span style={{width: 16, height: 16, borderRadius: 99, background: RED}} />
            <span style={{width: 16, height: 16, borderRadius: 99, background: PAPER, opacity: 0.85}} />
            <span
              style={{
                width: 16,
                height: 16,
                borderRadius: 99,
                border: `2px solid ${PAPER}`,
                boxSizing: 'border-box',
                opacity: 0.6,
              }}
            />
          </div>
          <div
            style={{
              flex: 1,
              textAlign: 'center',
              marginRight: 70,
              fontSize: 25,
              letterSpacing: '0.1em',
              opacity: 0.7,
            }}
          >
            agent — terminal
          </div>
        </div>

        {/* body */}
        <div
          style={{
            padding: '28px 30px 30px',
            fontSize: 34,
            lineHeight: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            minHeight: 420,
          }}
        >
          <div style={{opacity: frame >= 4 ? 1 : 0, whiteSpace: 'nowrap'}}>
            <span style={{color: RED_BRIGHT}}>$</span> {typed}
            <span
              style={{
                display: 'inline-block',
                width: 18,
                height: 34,
                marginLeft: 8,
                verticalAlign: '-5px',
                background: PAPER,
                opacity: Math.floor(frame / 12) % 2 === 0 ? 0.9 : 0.15,
              }}
            />
          </div>

          <div style={{...stamp(sRun, 'left bottom'), whiteSpace: 'nowrap'}}>
            <span style={{color: RED_BRIGHT}}>▶</span> running tests...
          </div>

          <div
            style={{
              opacity: frame >= 112 ? 1 : 0,
              transform: `translateX(${interpolate(sErr, [0, 1], [-24, 0])}px)`,
              background: 'rgba(255,91,54,0.16)',
              borderLeft: `8px solid ${RED_BRIGHT}`,
              padding: '8px 18px',
              marginLeft: -18,
              color: RED_BRIGHT,
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            ✗ FAIL expected 42, got 41
          </div>

          <div style={{...stamp(sPatch, 'left bottom'), whiteSpace: 'nowrap'}}>
            <span style={{color: RED_BRIGHT}}>↻</span> patch applied — retry
          </div>

          <div
            style={{
              marginTop: 10,
              alignSelf: 'flex-start',
              opacity: frame >= 148 ? 1 : 0,
              transform: `scale(${interpolate(sPass, [0, 1], [1.18, 1])})`,
              transformOrigin: 'left center',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                background: RED,
                color: PAPER,
                fontWeight: 700,
                padding: '8px 22px 6px',
                whiteSpace: 'nowrap',
              }}
            >
              ✓ 12 passed
            </span>
          </div>
        </div>
      </div>

      {/* agent loop rail */}
      <div
        style={{
          marginTop: 42,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        {TERMINAL_STEPS.map((step, i) => {
          const isActive = activeStep === i;
          const isDone = activeStep > i;
          return (
            <React.Fragment key={step.label}>
              <div
                style={{
                  border: `3px solid ${isActive || isDone ? INK : HAIRLINE}`,
                  background: isActive ? RED : isDone ? PAPER : 'transparent',
                  color: isActive ? PAPER : isDone ? INK : INK_SOFT,
                  boxShadow: isActive ? `5px 5px 0 ${INK}` : 'none',
                  padding: '12px 22px 9px',
                  fontFamily: MONO,
                  fontSize: 27,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  transform: isActive ? 'rotate(-2deg)' : 'none',
                }}
              >
                {step.label}
              </div>
              {i < TERMINAL_STEPS.length - 1 ? (
                <span style={{fontFamily: MONO, fontSize: 30, fontWeight: 700, color: INK_SOFT}}>
                  →
                </span>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </Stage>
  );
};

/* ------------------------------ 6. Reason 03: attempts --------------------- */

const PASS_INDICES = new Set([4, 9, 13, 19, 22, 28]);
const TILE_COUNT = 30;

const AttemptsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tileAt = (i: number) => 46 + i * 2;
  const appeared = Math.max(0, Math.min(TILE_COUNT, Math.floor((frame - 46) / 2) + 1));
  const checker = interpolate(frame, [78, 90], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="Reason 03 — The multiplier" no="06 / 08" />
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <Badge>03</Badge>
        <Kicker>Dozens of attempts</Kicker>
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 122,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          lineHeight: 0.9,
        }}
      >
        <div>TRY. FAIL.</div>
        <div>
          TRY AGAIN<span style={{color: RED}}>.</span>
        </div>
      </div>

      <div
        style={{
          marginTop: 30,
          background: PAPER_DEEP,
          border: `4px solid ${INK}`,
          boxShadow: `12px 12px 0 ${INK}`,
          padding: '24px 30px 26px',
          transform: 'rotate(0.8deg)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 16,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: '0.12em',
              paddingBottom: 12,
            }}
          >
            ATTEMPTS
          </span>
          <span
            style={{
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 0.9,
              color: RED,
              letterSpacing: '-0.04em',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            ×{String(appeared).padStart(2, '0')}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 96px)',
            gap: 16,
          }}
        >
          {Array.from({length: TILE_COUNT}, (_, i) => {
            const at = tileAt(i);
            const on = frame >= at;
            const pass = PASS_INDICES.has(i);
            const s = springAt(frame, fps, at, 16, 320);
            return (
              <div
                key={i}
                style={{
                  width: 96,
                  height: 96,
                  boxSizing: 'border-box',
                  border: `4px solid ${on ? INK : HAIRLINE}`,
                  background: on ? (pass ? RED : CARD) : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: pass ? 50 : 42,
                  color: pass ? PAPER : INK_SOFT,
                  opacity: on ? 1 : 0.25,
                  transform: on ? `scale(${interpolate(s, [0, 1], [0.7, 1])})` : 'none',
                }}
              >
                {on ? (pass ? '✓' : '✗') : ''}
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 22,
            background: INK,
            color: PAPER,
            padding: '12px 18px 9px',
            fontFamily: MONO,
            fontSize: 27,
            fontWeight: 700,
            letterSpacing: '0.06em',
            whiteSpace: 'nowrap',
            clipPath: `inset(0 ${(1 - checker) * 100}% 0 0)`,
          }}
        >
          ✓ CHECKED AGAINST REAL RESULTS
        </div>
      </div>
    </Stage>
  );
};

/* --------------------------------- 7. Payoff ------------------------------- */

const PayoffScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sFailed = springAt(frame, fps, 26, 11, 280);
  const sFixed = springAt(frame, fps, 108, 12, 260);

  return (
    <Stage>
      <SceneChrome label="The payoff" no="07 / 08" />
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <Badge>SAME TASK</Badge>
        <Kicker>One year later</Kicker>
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 142,
          fontWeight: 800,
          letterSpacing: '-0.055em',
          lineHeight: 0.9,
        }}
      >
        WATCH THIS<span style={{color: RED}}>.</span>
      </div>

      <div
        style={{
          position: 'relative',
          marginTop: 34,
          background: CARD,
          border: `4px solid ${INK}`,
          boxShadow: `12px 12px 0 ${INK}`,
          padding: '32px 34px 34px',
          transform: 'rotate(1deg)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: INK_SOFT,
          }}
        >
          <span>TASK #0412</span>
          <span>BUG FIX</span>
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            lineHeight: 1,
          }}
        >
          Fix the failing test
        </div>
        <div
          style={{
            marginTop: 24,
            background: INK,
            color: PAPER,
            fontFamily: MONO,
            fontSize: 30,
            padding: '16px 20px 13px',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{color: RED_BRIGHT}}>✗</span> test_pricing&nbsp;&nbsp;expected 42, got 41
        </div>

        {/* ten tries */}
        <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 28}}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 25,
              fontWeight: 700,
              letterSpacing: '0.08em',
              width: 88,
              lineHeight: 1.1,
            }}
          >
            10
            <br />
            TRIES
          </span>
          <div style={{display: 'flex', gap: 12}}>
            {Array.from({length: 10}, (_, i) => {
              const at = 60 + i * 3;
              const on = frame >= at;
              const pass = i === 9;
              const s = springAt(frame, fps, at, 16, 320);
              return (
                <div
                  key={i}
                  style={{
                    width: 52,
                    height: 52,
                    boxSizing: 'border-box',
                    border: `3px solid ${on ? INK : HAIRLINE}`,
                    background: on ? (pass ? RED : PAPER) : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: MONO,
                    fontSize: 30,
                    fontWeight: 700,
                    color: pass ? PAPER : INK_SOFT,
                    opacity: on ? 1 : 0.25,
                    transform: on ? `scale(${interpolate(s, [0, 1], [0.7, 1])})` : 'none',
                  }}
                >
                  {on ? (pass ? '✓' : '✗') : ''}
                </div>
              );
            })}
          </div>
        </div>

        {/* FAILED stamp */}
        {frame < 104 ? (
          <div
            style={{
              position: 'absolute',
              right: 26,
              top: 18,
              border: `8px solid ${RED}`,
              color: RED,
              fontFamily: theme.fonts.sans,
              fontWeight: 800,
              fontSize: 88,
              lineHeight: 1,
              letterSpacing: '0.01em',
              padding: '4px 18px 6px',
              transform: `rotate(7deg) scale(${interpolate(sFailed, [0, 1], [1.35, 1])})`,
              opacity: frame >= 26 ? 1 : 0,
            }}
          >
            FAILED
          </div>
        ) : null}

        {/* FIXED stamp — the held payoff */}
        {frame >= 108 ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              transform: `translate(-50%, -50%) rotate(-7deg) scale(${interpolate(
                sFixed,
                [0, 1],
                [1.4, 1],
              )})`,
              border: `10px solid ${RED}`,
              background: PAPER,
              color: RED,
              fontFamily: theme.fonts.sans,
              fontWeight: 800,
              fontSize: 156,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              padding: '8px 26px 14px',
              whiteSpace: 'nowrap',
              boxShadow: `10px 10px 0 ${INK}`,
            }}
          >
            FIXED ✓
          </div>
        ) : null}
      </div>
    </Stage>
  );
};

/* --------------------------------- 8. Final -------------------------------- */

const FINAL_ROWS = [
  {no: '01', label: 'BETTER MODELS', at: 4, indent: 0},
  {no: '02', label: 'REAL FEEDBACK', at: 36, indent: 86},
  {no: '03', label: 'MORE ATTEMPTS', at: 68, indent: 0},
];

const FinalScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sBanner = springAt(frame, fps, 98, 11, 260);

  return (
    <Stage>
      <SceneChrome label="So — why so fast?" no="08 / 08" />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingBottom: 100,
        }}
      >
        {FINAL_ROWS.map((row) => {
          const s = springAt(frame, fps, row.at, 15, 240);
          return (
            <div
              key={row.no}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 22,
                marginLeft: row.indent,
                paddingBottom: 16,
                marginBottom: 34,
                borderBottom: `3px solid ${INK}`,
                opacity: s > 0 ? 1 : 0,
                transform: `translateX(${interpolate(s, [0, 1], [-90, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 36,
                  fontWeight: 700,
                  color: RED,
                  letterSpacing: '0.04em',
                }}
              >
                {row.no}
              </span>
              <span
                style={{
                  fontSize: 100,
                  fontWeight: 800,
                  letterSpacing: '-0.045em',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                {row.label}
              </span>
            </div>
          );
        })}

        <div
          style={{
            marginTop: 26,
            background: RED,
            color: PAPER,
            border: `4px solid ${INK}`,
            boxShadow: `12px 12px 0 ${INK}`,
            padding: '28px 36px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transform: `rotate(-1.8deg) scale(${interpolate(sBanner, [0, 1], [1.22, 1])})`,
            opacity: frame >= 98 ? 1 : 0,
          }}
        >
          <div
            style={{
              fontSize: 162,
              fontWeight: 800,
              letterSpacing: '-0.055em',
              lineHeight: 0.86,
            }}
          >
            <div>SPEEDING</div>
            <div>UP.</div>
          </div>
          <svg viewBox="0 0 160 160" style={{width: 132, height: 132, flexShrink: 0}}>
            <path
              d="M28 132 L128 32"
              stroke={PAPER}
              strokeWidth="20"
              strokeLinecap="square"
              fill="none"
            />
            <polygon points="142,18 80,20 140,80" fill={PAPER} />
          </svg>
        </div>
      </div>
    </Stage>
  );
};

/* ------------------------------- Composition ------------------------------- */

export const WhyAgentsSmarter: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: PAPER}}>
      <PaperStage />

      <Sequence from={0} durationInFrames={80}>
        <HookChatbot />
      </Sequence>
      <Sequence from={80} durationInFrames={70}>
        <HookFast />
      </Sequence>
      <Sequence from={150} durationInFrames={48}>
        <ThreeReasons />
      </Sequence>
      <Sequence from={198} durationInFrames={108}>
        <ModelsScene />
      </Sequence>
      <Sequence from={306} durationInFrames={164}>
        <ToolsScene />
      </Sequence>
      <Sequence from={470} durationInFrames={136}>
        <AttemptsScene />
      </Sequence>
      <Sequence from={606} durationInFrames={142}>
        <PayoffScene />
      </Sequence>
      <Sequence from={748} durationInFrames={152}>
        <FinalScene />
      </Sequence>

      {/* Narration */}
      <Audio src={staticFile(narration.audio)} volume={0.9} />

      {/* SFX cues — every sound in public/sfx is peak-normalised to -1 dBFS,
          so these volumes are relative to the voice, not to raw synth gain. */}
      <SfxCue at={0} name="bass-hit" volume={0.5} />
      <SfxCue at={42} name="tick" volume={0.5} />
      <SfxCue at={80} name="whoosh" volume={0.4} />
      <SfxCue at={108} name="bass-hit" volume={0.5} />
      <SfxCue at={150} name="pop" volume={0.55} />
      <SfxCue at={162} name="tick" volume={0.42} />
      <SfxCue at={166} name="tick" volume={0.42} />
      <SfxCue at={170} name="tick" volume={0.42} />
      <SfxCue at={198} name="whoosh" volume={0.38} />
      <SfxCue at={222} name="tick" volume={0.42} />
      <SfxCue at={236} name="tick" volume={0.42} />
      <SfxCue at={250} name="tick" volume={0.42} />
      <SfxCue at={264} name="tick" volume={0.44} />
      <SfxCue at={270} name="whoosh" volume={0.34} />
      <SfxCue at={306} name="whoosh" volume={0.4} />
      <SfxCue at={348} name="tick" volume={0.5} />
      <SfxCue at={394} name="tick" volume={0.46} />
      <SfxCue at={418} name="bass-hit" volume={0.46} />
      <SfxCue at={442} name="tick" volume={0.48} />
      <SfxCue at={454} name="ding" volume={0.5} />
      <SfxCue at={470} name="whoosh" volume={0.36} />
      <SfxCue at={516} name="tick" volume={0.4} />
      <SfxCue at={524} name="ding" volume={0.38} />
      <SfxCue at={530} name="tick" volume={0.4} />
      <SfxCue at={542} name="ding" volume={0.38} />
      <SfxCue at={550} name="tick" volume={0.42} />
      <SfxCue at={572} name="ding" volume={0.4} />
      <SfxCue at={606} name="whoosh" volume={0.4} />
      <SfxCue at={632} name="bass-hit" volume={0.5} />
      <SfxCue at={666} name="tick" volume={0.4} />
      <SfxCue at={672} name="tick" volume={0.4} />
      <SfxCue at={678} name="tick" volume={0.4} />
      <SfxCue at={684} name="tick" volume={0.4} />
      <SfxCue at={714} name="bass-hit" volume={0.5} />
      <SfxCue at={714} name="ding" volume={0.46} />
      <SfxCue at={752} name="tick" volume={0.48} />
      <SfxCue at={784} name="tick" volume={0.48} />
      <SfxCue at={816} name="tick" volume={0.48} />
      <SfxCue at={820} name="riser" volume={0.5} />
      <SfxCue at={846} name="bass-hit" volume={0.52} />

      {/* Word-synced captions, ink on paper */}
      <KaraokeCaption
        words={narration.words}
        bottom={360}
        textSize={62}
        highlightColor={RED}
        baseColor={INK}
        textShadow="none"
      />
    </AbsoluteFill>
  );
};
