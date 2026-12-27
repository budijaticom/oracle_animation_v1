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
import narrationJson from '../../public/narration/aimistake/narration.json';

const narration = narrationJson as Narration;

/**
 * "AI can make mistakes — know your fundamentals" — 90s vertical explainer.
 * 1080x1920 @ 30fps, 2700 frames (84.2s of VO + a 6s hold on the end card).
 *
 * Design reference: 1970s technical-report / risograph print. Cream paper,
 * black ink, ONE accent (signal red), hard offset shadows, mono figure
 * labels. The video is built on one concrete, checkable example — a train
 * average-speed question the AI answers "90 km/h" (correct is 40) — and walks
 * that single example through "AI answer → you verify → fundamentals as the
 * ruler". Scene cuts align to the narration word timings in
 * public/narration/aimistake/narration.json (en-US-AndrewNeural, 210 words).
 */

const PAPER = '#f2ead8';
const PAPER_DEEP = '#e3d7bc';
const CARD = '#f8f1e2';
const INK = '#1a1712';
const RED = '#d93a2b';
const RED_BRIGHT = '#ff5b3c';
const INK_SOFT = 'rgba(26,23,18,0.55)';
const MONO = "'DejaVu Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Seconds → composition frame (fps 30). */
const S = (seconds: number) => Math.round(seconds * 30);

/** Spring that stays at 0 before its start frame. */
const springAt = (frame: number, fps: number, at: number, damping = 14, stiffness = 240) => {
  if (frame < at) return 0;
  return spring({frame: frame - at, fps, config: {damping, stiffness, mass: 0.7}});
};

/** Hard pop-in: no fade, quick rise + settle. 0 before `at`. */
const stamp = (s: number, origin = 'left center'): React.CSSProperties => ({
  opacity: s > 0 ? 1 : 0,
  transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px) scale(${interpolate(
    s,
    [0, 1],
    [1.06, 1],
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
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(26,23,18,0.09) 1.3px, transparent 1.4px)',
          backgroundSize: '11px 11px',
          opacity: 0.5,
        }}
      />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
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
      padding: '188px 76px 420px',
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

const Badge: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span
    style={{
      display: 'inline-block',
      background: RED,
      color: PAPER,
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: 28,
      letterSpacing: '0.1em',
      padding: '9px 18px 7px',
      boxShadow: `5px 5px 0 ${INK}`,
      transform: 'rotate(-1.5deg)',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

const KickerRow: React.FC<{badge?: string; children: React.ReactNode}> = ({badge, children}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
    {badge ? <Badge>{badge}</Badge> : <span style={{width: 20, height: 20, background: RED}} />}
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

const Strike: React.FC<{s: number; color?: string; height?: number; top?: string; rotate?: number}> = ({
  s,
  color = RED,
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

/* --------------------------- Scene 1 — The AI answer ---------------------- */

const AiAnswerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sPanel = springAt(frame, fps, 0, 14, 250);
  const sStamp = springAt(frame, fps, 30, 11, 280);
  const sSure = springAt(frame, fps, 150, 10, 280);

  return (
    <Stage>
      <SceneChrome label="An AI answer" no="01 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <KickerRow badge="Q">A train covers 60 km in 1.5 hours.</KickerRow>
        <div style={{fontSize: 66, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, marginTop: 18}}>
          What's its average speed?
        </div>

        {/* the AI's confident, wrong answer card */}
        <div
          style={{
            position: 'relative',
            marginTop: 34,
            background: INK,
            color: PAPER,
            border: `4px solid ${INK}`,
            boxShadow: `14px 14px 0 ${RED}`,
            padding: '34px 40px 38px',
            transform: 'rotate(-0.7deg)',
            ...stamp(sPanel, 'left center'),
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: MONO,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: '0.12em',
              opacity: 0.7,
            }}
          >
            <span>AI — ANSWER</span>
            <span>4 SECONDS</span>
          </div>
          <div
            style={{
              position: 'relative',
              display: 'inline-block',
              marginTop: 14,
            }}
          >
            <span style={{fontSize: 196, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 0.9}}>
              90
            </span>
            <span style={{fontSize: 96, letterSpacing: '-0.03em'}}> km/h</span>
            <Strike s={springAt(frame, fps, 30, 11, 280)} height={20} top="50%" />
          </div>
          <div style={{marginTop: 6, fontFamily: MONO, fontSize: 30, fontWeight: 700, color: RED_BRIGHT}}>
            — delivered completely sure.
          </div>
        </div>

        {/* the correction stamp */}
        <div style={{position: 'absolute', left: 76, top: 736, ...stamp(sStamp, 'left center')}}>
          <div
            style={{
              position: 'relative',
              display: 'inline-block',
              border: `9px solid ${RED}`,
              background: PAPER,
              color: RED,
              fontWeight: 800,
              fontSize: 112,
              lineHeight: 1,
              letterSpacing: '-0.03em',
              padding: '6px 24px 10px',
              whiteSpace: 'nowrap',
              boxShadow: `10px 10px 0 ${INK}`,
              transform: 'rotate(-3deg)',
            }}
          >
            WRONG
          </div>
        </div>

        {/* the "sounds sure" stamp */}
        <div style={{position: 'absolute', left: 560, top: 736, opacity: frame >= 150 ? 1 : 0, ...stamp(sSure, 'left center')}}>
          <div
            style={{
              position: 'relative',
              display: 'inline-block',
              border: `7px solid ${INK}`,
              color: INK,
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
            SOUNDS SURE ✓
          </div>
        </div>
      </div>
    </Stage>
  );
};

/* ---------------------- Scene 2 — The working (verify) --------------------- */

const WorkingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sQ = springAt(frame, fps, 0, 14, 250);
  const sDiv = springAt(frame, fps, 30, 14, 240);
  const sCheck = springAt(frame, fps, 96, 12, 260);
  const sNot = springAt(frame, fps, 140, 11, 270);

  return (
    <Stage>
      <SceneChrome label="Verify the working" no="02 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{...stamp(sQ)}}>
          <div style={{fontSize: 58, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1}}>
            Average speed = distance ÷ time
          </div>
        </div>

        {/* the actual division, done by hand */}
        <div
          style={{
            position: 'relative',
            marginTop: 30,
            background: CARD,
            border: `4px solid ${INK}`,
            boxShadow: `12px 12px 0 ${INK}`,
            padding: '28px 36px 30px',
            transform: 'rotate(-0.8deg)',
            ...stamp(sDiv, 'left center'),
          }}
        >
          <div style={{fontFamily: MONO, fontSize: 34, fontWeight: 700, letterSpacing: '0.06em', color: INK_SOFT}}>
            THE MATH, BY HAND:
          </div>
          <div style={{fontSize: 132, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, marginTop: 14}}>
            60 ÷ 1.5
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 10}}>
            <span style={{fontSize: 76, fontWeight: 800, color: INK_SOFT}}>=</span>
            <span
              style={{
                fontSize: 150,
                fontWeight: 800,
                letterSpacing: '-0.05em',
                color: RED,
                opacity: sCheck > 0 ? 1 : 0,
                transform: `scale(${interpolate(sCheck, [0, 1], [1.2, 1])})`,
                transformOrigin: 'left center',
              }}
            >
              40 <span style={{fontSize: 76, letterSpacing: '-0.02em'}}>km/h</span>
            </span>
          </div>
          <div
            style={{
              position: 'absolute',
              right: 20,
              top: 16,
              fontFamily: MONO,
              fontSize: 28,
              fontWeight: 700,
              color: RED,
              opacity: frame >= 96 ? 1 : 0,
            }}
          >
            ✓ 40 × 1.5 = 60
          </div>
        </div>

        {/* why 90 fails */}
        <div style={{marginTop: 28, ...stamp(sNot, 'left center')}}>
          <div style={{fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1}}>
            <span style={{color: RED}}>90 × 1.5 = 135 km.</span> Not 60.
          </div>
        </div>
      </div>
    </Stage>
  );
};

/* ------------------------- Scene 3 — Why it's wrong ----------------------- */

const PredictScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 30, 13, 250);
  const s3 = springAt(frame, fps, 58, 12, 260);

  return (
    <Stage>
      <SceneChrome label="Why it slips through" no="03 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, ...stamp(s1)}}>
          IT WASN'T
        </div>
        <div style={{fontSize: 150, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 0.88, color: RED, ...stamp(s2)}}>
          LYING.
        </div>
        <div style={{fontSize: 70, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, marginTop: 20, ...stamp(s3)}}>
          It predicted what a
        </div>
        <div style={{fontSize: 70, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, ...stamp(s3)}}>
          <span style={{color: RED}}>confident</span> answer
        </div>
        <div style={{fontSize: 70, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, ...stamp(s3)}}>
          looks like.
        </div>
      </div>
    </Stage>
  );
};

/* --------------------- Scene 4 — Wrong can be spelled --------------------- */

const SpelledScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 14, 13, 250);
  const s3 = springAt(frame, fps, 30, 13, 250);
  const s4 = springAt(frame, fps, 48, 12, 260);

  return (
    <Stage>
      <SceneChrome label="The trap" no="04 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, ...stamp(s1)}}>
          WRONG CAN BE
        </div>
        <div style={{fontSize: 116, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, color: RED, ...stamp(s2)}}>
          PERFECTLY
        </div>
        <div style={{fontSize: 116, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, ...stamp(s2)}}>
          SPELLED.
        </div>
        <div style={{display: 'flex', gap: 16, marginTop: 44, ...stamp(s3)}}>
          {['SPELLED ✓', 'FLOATED ✓', 'CERTAIN ✓'].map((t) => (
            <span
              key={t}
              style={{
                fontFamily: MONO,
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: '0.04em',
                border: `4px solid ${INK}`,
                background: CARD,
                boxShadow: `6px 6px 0 ${INK}`,
                padding: '12px 18px 9px',
              }}
            >
              {t}
            </span>
          ))}
        </div>
        <div
          style={{
            display: 'flex',
            gap: 16,
            marginTop: 22,
            ...stamp(s4),
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: '0.04em',
              border: `4px solid ${RED}`,
              background: RED,
              color: PAPER,
              boxShadow: `6px 6px 0 ${INK}`,
              padding: '12px 18px 9px',
            }}
          >
            CORRECT ✗
          </span>
          <span style={{fontFamily: MONO, fontSize: 30, fontWeight: 700, letterSpacing: '0.04em', color: INK_SOFT}}>
            the one thing it didn't check
          </span>
        </div>
      </div>
    </Stage>
  );
};

/* --------------------- Scene 5 — Smoother, less we check ------------------ */

const SmootherScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 12, 13, 250);
  const s3 = springAt(frame, fps, 26, 13, 250);
  const s4 = springAt(frame, fps, 40, 12, 260);
  const line = interpolate(frame, [46, 90], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="Why it gets past us" no="05 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, ...stamp(s1)}}>
          THE SMOOTHER
        </div>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, ...stamp(s2)}}>
          IT SOUNDS
        </div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 14, ...stamp(s3)}}>
          <span style={{fontSize: 76, fontWeight: 800, letterSpacing: '-0.04em'}}>THE LESS</span>
          <span style={{fontSize: 130, fontWeight: 800, letterSpacing: '-0.05em', color: RED, ...stamp(s4)}}>
            WE CHECK.
          </span>
        </div>
        {/* a smooth line that goes down — confidence vs checking */}
        <svg viewBox="0 0 820 220" style={{width: '100%', height: 'auto', display: 'block', marginTop: 36}}>
          <line x1="30" y1="30" x2="30" y2="190" stroke={INK} strokeWidth="5" />
          <line x1="30" y1="190" x2="790" y2="190" stroke={INK} strokeWidth="5" />
          <path
            d="M40 60 C 260 66, 420 96, 560 140 S 760 182, 780 186"
            fill="none"
            stroke={RED}
            strokeWidth="12"
            strokeLinecap="square"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - line}
          />
          <text x="60" y="52" fontFamily={MONO} fontSize="26" fontWeight="700" fill={INK_SOFT}>
            MORE POLISHED
          </text>
          <text x="600" y="214" fontFamily={MONO} fontSize="26" fontWeight="700" fill={RED}>
            LESS CHECKING
          </text>
        </svg>
      </div>
    </Stage>
  );
};

/* --------------------- Scene 6 — The ruler / fundamentals ----------------- */

const RulerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 16, 13, 250);
  const s3 = springAt(frame, fps, 40, 12, 260);
  const s4 = springAt(frame, fps, 66, 12, 260);

  return (
    <Stage>
      <SceneChrome label="What you actually carry" no="06 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, ...stamp(s1)}}>
          THAT'S WHAT
        </div>
        <div style={{fontSize: 150, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 0.88, color: RED, ...stamp(s2)}}>
          FUNDAMENTALS
        </div>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, ...stamp(s3)}}>
          ARE FOR.
        </div>
        <div style={{marginTop: 18, fontSize: 58, fontWeight: 800, letterSpacing: '-0.03em', ...stamp(s4)}}>
          They're the <span style={{color: RED}}>ruler</span> you carry in your head.
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 7 — Run the three questions --------------------- */

const RulerQuestions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sHead = springAt(frame, fps, 0, 14, 250);
  const q1 = springAt(frame, fps, 30, 13, 250);
  const q2 = springAt(frame, fps, 72, 13, 250);
  const q3 = springAt(frame, fps, 114, 13, 250);

  return (
    <Stage>
      <SceneChrome label="Run it past the ruler" no="07 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 66, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, ...stamp(sHead)}}>
          Before you trust it, ask the three:
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 22, marginTop: 40}}>
          {[
            {no: '01', label: 'Is that speed reasonable?', s: q1, at: 30},
            {no: '02', label: 'Is that total in the right ballpark?', s: q2, at: 72},
            {no: '03', label: "What doesn't add up?", s: q3, at: 114},
          ].map((q) => (
            <div
              key={q.no}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                background: CARD,
                border: `4px solid ${INK}`,
                boxShadow: `8px 8px 0 ${INK}`,
                padding: '16px 24px 14px',
                ...stamp(q.s, 'left center'),
              }}
            >
              <span style={{fontFamily: MONO, fontSize: 32, fontWeight: 700, color: RED, width: 44}}>
                {q.no}
              </span>
              <span style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em'}}>
                {q.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 8 — Off the ruler → notice -------------------- */

const NoticeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 20, 13, 250);
  const s3 = springAt(frame, fps, 62, 11, 280);
  // a 90 chip sliding off the right end of a ruler
  const off = interpolate(frame, [10, 50], [0, 1], {
    ...CLAMP,
    easing: Easing.in(Easing.cubic),
  });
  const ruler = springAt(frame, fps, 4, 14, 240);

  return (
    <Stage>
      <SceneChrome label="When it falls off" no="08 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 96, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, ...stamp(s1)}}>
          WHEN IT FALLS OFF
        </div>
        <div style={{fontSize: 96, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, ...stamp(s2)}}>
          THE RULER
        </div>
        {/* ruler + chip sliding off */}
        <div
          style={{
            position: 'relative',
            marginTop: 36,
            opacity: ruler > 0 ? 1 : 0,
            height: 180,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 120,
              top: 78,
              height: 84,
              background: CARD,
              border: `5px solid ${INK}`,
              overflow: 'hidden',
            }}
          >
            {Array.from({length: 15}, (_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 20 + i * 52,
                  top: 0,
                  width: 4,
                  height: i % 5 === 0 ? 84 : 42,
                  background: INK,
                }}
              />
            ))}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 40,
              width: 180,
              height: 140,
              background: RED,
              color: PAPER,
              fontWeight: 800,
              fontSize: 64,
              letterSpacing: '-0.04em',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translateX(${off * 820}px) rotate(${off * 30}deg)`,
              boxShadow: `8px 8px 0 ${INK}`,
            }}
          >
            90
          </div>
        </div>
        <div style={{fontSize: 120, fontWeight: 800, letterSpacing: '-0.05em', color: RED, marginTop: 26, ...stamp(s3)}}>
          YOU NOTICE.
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 9 — Without it, hoping ------------------------ */

const HopingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 24, 13, 250);
  const s3 = springAt(frame, fps, 50, 13, 250);
  const s4 = springAt(frame, fps, 84, 11, 270);

  return (
    <Stage>
      <SceneChrome label="Without the ruler" no="09 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, ...stamp(s1)}}>
          Without it, you're just
        </div>
        <div style={{fontSize: 108, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92, marginTop: 10, ...stamp(s2)}}>
          READING NEAT
        </div>
        <div style={{fontSize: 108, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.92, ...stamp(s2)}}>
          HANDWRITING
        </div>
        <div style={{fontSize: 96, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 14, ...stamp(s3)}}>
          AND
        </div>
        <div
          style={{
            position: 'relative',
            alignSelf: 'flex-start',
            ...stamp(s4, 'left center'),
          }}
        >
          <span
            style={{
              display: 'inline-block',
              fontSize: 168,
              fontWeight: 800,
              letterSpacing: '-0.05em',
              color: RED,
              whiteSpace: 'nowrap',
              border: `8px solid ${RED}`,
              padding: '4px 26px 10px',
              transform: 'rotate(-3deg)',
              boxShadow: `10px 10px 0 ${INK}`,
            }}
          >
            HOPING.
          </span>
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 10 — Don't hand over the whole job ------------ */

const DraftScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 20, 13, 250);
  const s3 = springAt(frame, fps, 44, 12, 260);
  const s4 = springAt(frame, fps, 68, 12, 260);

  return (
    <Stage>
      <SceneChrome label="The split" no="10 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, ...stamp(s1)}}>
          Don't hand over your whole job.
        </div>
        <div style={{fontSize: 120, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, color: RED, ...stamp(s2)}}>
          HAND OVER THE DRAFT.
        </div>

        {/* two columns: AI does / you keep */}
        <div style={{display: 'flex', gap: 22, marginTop: 36}}>
          <div style={{flex: 1, ...stamp(s3)}}>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: INK_SOFT,
                marginBottom: 8,
              }}
            >
              AI DOES
            </div>
            <div style={{border: `4px solid ${INK}`, background: CARD, boxShadow: `8px 8px 0 ${INK}`, padding: '14px 18px 12px'}}>
              <div style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1}}>
                the typing,<br />the sorting,
              </div>
            </div>
          </div>
          <div style={{flex: 1, ...stamp(s4)}}>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: INK_SOFT,
                marginBottom: 8,
              }}
            >
              YOU KEEP
            </div>
            <div style={{border: `4px solid ${RED}`, background: PAPER, boxShadow: `8px 8px 0 ${INK}`, padding: '14px 18px 12px'}}>
              <div style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1, color: RED}}>
                the checking,<br />the thinking,
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 30,
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            ...stamp(springAt(frame, fps, 92, 12, 260)),
          }}
        >
          and <span style={{color: RED}}>signing your name.</span>
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 11 — You still do three things ---------------- */

const STILL_ROWS = [
  {label: 'ASK THE QUESTION', at: 0},
  {label: 'CHECK THE WORK', at: 49},
  {label: 'SIGN YOUR NAME', at: 83},
];

const StillYouScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sHead = springAt(frame, fps, 0, 13, 250);

  return (
    <Stage>
      <SceneChrome label="Still your job" no="11 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, ...stamp(sHead)}}>
          YOU STILL
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18, marginTop: 30}}>
          {STILL_ROWS.map((row) => {
            const s = springAt(frame, fps, row.at, 13, 250);
            return (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  background: CARD,
                  border: `4px solid ${INK}`,
                  boxShadow: `8px 8px 0 ${INK}`,
                  padding: '18px 26px 16px',
                  ...stamp(s, 'left center'),
                }}
              >
                <span style={{width: 26, height: 26, border: `4px solid ${INK}`, background: RED, flexShrink: 0}} />
                <span style={{fontSize: 52, fontWeight: 800, letterSpacing: '-0.03em'}}>
                  {row.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 12 — The three-step check --------------------- */

const STEP_ROWS = [
  {no: '01', label: 'ASK FOR THE WORKING', at: 0},
  {no: '02', label: 'TEST IT AGAINST WHAT YOU KNOW', at: 42},
  {no: '03', label: 'THEN OWN THE RESULT', at: 95},
];

const StepsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sHead = springAt(frame, fps, 0, 13, 250);

  return (
    <Stage>
      <SceneChrome label="The check" no="12 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 66, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, ...stamp(sHead)}}>
          The three-step check:
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 20, marginTop: 30}}>
          {STEP_ROWS.map((row) => {
            const s = springAt(frame, fps, row.at, 13, 250);
            return (
              <div
                key={row.no}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22,
                  background: CARD,
                  border: `4px solid ${INK}`,
                  boxShadow: `8px 8px 0 ${INK}`,
                  padding: '18px 26px 16px',
                  ...stamp(s, 'left center'),
                }}
              >
                <span style={{fontFamily: MONO, fontSize: 34, fontWeight: 700, color: RED, width: 50}}>
                  {row.no}
                </span>
                <span style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em'}}>
                  {row.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 13 — Don't send it ---------------------------- */

const DontSendScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sMail = springAt(frame, fps, 0, 14, 250);
  const sBlank = springAt(frame, fps, 34, 13, 250);
  const sStamp = springAt(frame, fps, 70, 11, 280);

  return (
    <Stage>
      <SceneChrome label="The gate" no="13 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div
          style={{
            position: 'relative',
            background: CARD,
            border: `4px solid ${INK}`,
            boxShadow: `12px 12px 0 ${INK}`,
            padding: '24px 32px 26px',
            transform: 'rotate(-0.6deg)',
            ...stamp(sMail, 'left center'),
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.1em', color: INK_SOFT}}>
            <span>TO: CLIENT</span>
            <span>DRAFT</span>
          </div>
          <div style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 12}}>
            Average speed: 90 km/h
          </div>
          <div
            style={{
              marginTop: 20,
              border: `4px dashed ${INK}`,
              padding: '16px 20px 14px',
              fontFamily: MONO,
              fontSize: 30,
              fontWeight: 700,
              color: INK_SOFT,
              ...stamp(sBlank, 'left center'),
            }}
          >
            HOW DID IT GET THERE? <span style={{color: RED}}>— blank</span>
          </div>

          {/* the gate stamp */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              transform: `translate(-50%, -50%) rotate(-7deg) scale(${interpolate(sStamp, [0, 1], [1.35, 1])})`,
              border: `10px solid ${RED}`,
              background: PAPER,
              color: RED,
              fontWeight: 800,
              fontSize: 132,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              padding: '8px 26px 14px',
              whiteSpace: 'nowrap',
              boxShadow: `10px 10px 0 ${INK}`,
              opacity: frame >= 70 ? 1 : 0,
            }}
          >
            DON'T SEND IT.
          </div>
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 14 — Fast assistant, not boss ---------------- */

const AssistantScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sYou = springAt(frame, fps, 0, 13, 250);
  const sAi = springAt(frame, fps, 36, 13, 250);
  const sStamp = springAt(frame, fps, 78, 11, 280);

  return (
    <Stage>
      <SceneChrome label="The role" no="14 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 62, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, ...stamp(sYou)}}>
          Use AI as a fast assistant
        </div>

        {/* org chart: you above, AI below */}
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 30}}>
          <div
            style={{
              background: RED,
              color: PAPER,
              border: `4px solid ${INK}`,
              boxShadow: `9px 9px 0 ${INK}`,
              padding: '16px 34px 12px',
              ...stamp(sYou, 'center center'),
            }}
          >
            <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.12em', opacity: 0.85}}>YOU</div>
            <div style={{fontSize: 64, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>IN CHARGE</div>
          </div>
          <svg viewBox="0 0 40 90" style={{width: 40, height: 90}}>
            <line x1="20" y1="0" x2="20" y2="90" stroke={INK} strokeWidth="6" />
          </svg>
          <div
            style={{
              position: 'relative',
              background: CARD,
              border: `4px solid ${INK}`,
              boxShadow: `9px 9px 0 ${INK}`,
              padding: '16px 34px 12px',
              ...stamp(sAi, 'center center'),
            }}
          >
            <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: '0.12em', color: INK_SOFT}}>AI</div>
            <div style={{fontSize: 64, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>FAST ASSISTANT</div>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: `translate(-50%, -50%) rotate(-5deg) scale(${interpolate(sStamp, [0, 1], [1.3, 1])})`,
                border: `8px solid ${RED}`,
                background: PAPER,
                color: RED,
                fontWeight: 800,
                fontSize: 66,
                lineHeight: 1,
                padding: '6px 18px 10px',
                whiteSpace: 'nowrap',
                opacity: frame >= 78 ? 1 : 0,
              }}
            >
              NOT THE BOSS.
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 15 — The real goal ---------------------------- */

const GoalScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 22, 12, 260);
  const strike = interpolate(frame, [8, 22], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="The real goal" no="15 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{position: 'relative', alignSelf: 'flex-start', ...stamp(s1)}}>
          <span style={{fontSize: 88, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, opacity: frame >= 22 ? 0.42 : 1}}>
            THE GOAL ISN'T TO USE IT LESS.
          </span>
          <Strike s={strike} height={16} top="50%" />
        </div>
        <div
          style={{
            position: 'relative',
            alignSelf: 'flex-start',
            marginTop: 26,
            ...stamp(s2, 'left center'),
          }}
        >
          <span style={{fontSize: 104, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, color: RED, whiteSpace: 'nowrap'}}>
            IT'S TO KNOW
          </span>
          <span style={{position: 'absolute', left: 0, right: 0, bottom: -8, height: 10, background: RED, transformOrigin: 'left center', transform: `scaleX(${interpolate(frame, [30, 44], [0, 1], CLAMP)})`}} />
        </div>
        <div style={{fontSize: 104, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, color: RED, ...stamp(springAt(frame, fps, 56, 12, 260), 'left center')}}>
          WHEN IT'S WRONG.
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 16 — Before you paste, pause ------------------ */

const PauseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sHead = springAt(frame, fps, 0, 14, 250);
  const sBig = springAt(frame, fps, 40, 11, 280);
  const sQ = springAt(frame, fps, 118, 13, 250);
  const sLearn = springAt(frame, fps, 142, 12, 260);

  return (
    <Stage>
      <SceneChrome label="Before you paste" no="16 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, ...stamp(sHead)}}>
          Before you paste,
        </div>
        <div
          style={{
            position: 'relative',
            alignSelf: 'flex-start',
            ...stamp(sBig, 'left center'),
          }}
        >
          <span style={{fontSize: 190, fontWeight: 800, letterSpacing: '-0.055em', color: RED, whiteSpace: 'nowrap'}}>
            PAUSE.
          </span>
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1,
            marginTop: 22,
            ...stamp(sQ, 'left center'),
          }}
        >
          Can you check it?
        </div>
        <div
          style={{
            marginTop: 20,
            alignSelf: 'flex-start',
            background: INK,
            color: PAPER,
            padding: '14px 28px 10px',
            fontFamily: MONO,
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
            ...stamp(sLearn, 'left center'),
          }}
        >
          If not — learn that first.
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- Scene 17 — The payoff ------------------------------ */

const PayoffScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 14, 250);
  const s2 = springAt(frame, fps, 34, 11, 280);
  const underline = interpolate(frame, [46, 60], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="The bottom line" no="17 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, ...stamp(s1)}}>
          THE ANSWER IS NOT
        </div>
        <div style={{fontSize: 128, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, color: RED, ...stamp(s2)}}>
          THE JOB.
        </div>
        <div style={{position: 'relative', marginTop: 22, ...stamp(springAt(frame, fps, 60, 12, 260), 'left center')}}>
          <span style={{fontSize: 118, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9, whiteSpace: 'nowrap'}}>
            THE JUDGMENT
          </span>
          <span style={{position: 'absolute', left: 0, right: 0, bottom: -8, height: 12, background: RED, transformOrigin: 'left center', transform: `scaleX(${underline})`}} />
        </div>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 22, ...stamp(springAt(frame, fps, 82, 13, 250))}}>
          IS YOURS.
        </div>
      </div>
    </Stage>
  );
};

/* ------------------- End card — the checklist CTA ----------------------- */

const END_CHECK = [
  {label: 'CAN YOU CHECK IT?', at: 6},
  {label: 'IF NOT, LEARN THAT FIRST', at: 30},
  {label: 'THE JUDGMENT IS YOURS', at: 60},
];

const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sHead = springAt(frame, fps, 0, 13, 250);
  const sCard = springAt(frame, fps, 10, 12, 250);

  return (
    <Stage>
      <SceneChrome label="Save this" no="18 / 18" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, ...stamp(sHead)}}>
          For the next answer that sounds perfect:
        </div>
        <div
          style={{
            marginTop: 24,
            background: CARD,
            border: `4px solid ${INK}`,
            boxShadow: `12px 12px 0 ${INK}`,
            padding: '24px 34px 28px',
            transform: 'rotate(-0.7deg)',
            ...stamp(sCard, 'left center'),
          }}
        >
          {END_CHECK.map((row) => {
            const s = springAt(frame, fps, row.at, 13, 250);
            return (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  paddingBottom: 14,
                  marginBottom: 14,
                  borderBottom: `3px solid ${INK}`,
                  ...stamp(s, 'left center'),
                }}
              >
                <span style={{width: 26, height: 26, border: `4px solid ${INK}`, background: RED, flexShrink: 0}} />
                <span style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em'}}>
                  {row.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

export const AiMistake: React.FC = () => {
  const frame = useCurrentFrame();
  // The end card spells the final line itself — hide the karaoke band there.
  const onEndCard = frame >= S(69.5);

  return (
    <AbsoluteFill style={{backgroundColor: PAPER}}>
      <PaperStage />

      {/* beat cuts aligned to the narration */}
      <Sequence from={0} durationInFrames={S(7)}>
        <AiAnswerScene />
      </Sequence>
      <Sequence from={S(7)} durationInFrames={S(7.5)}>
        <WorkingScene />
      </Sequence>
      <Sequence from={S(14.5)} durationInFrames={S(4.5)}>
        <PredictScene />
      </Sequence>
      <Sequence from={S(19)} durationInFrames={S(2.5)}>
        <SpelledScene />
      </Sequence>
      <Sequence from={S(21.5)} durationInFrames={S(3.5)}>
        <SmootherScene />
      </Sequence>
      <Sequence from={S(25)} durationInFrames={S(5)}>
        <RulerScene />
      </Sequence>
      <Sequence from={S(30)} durationInFrames={S(5)}>
        <RulerQuestions />
      </Sequence>
      <Sequence from={S(35)} durationInFrames={S(4)}>
        <NoticeScene />
      </Sequence>
      <Sequence from={S(39)} durationInFrames={S(4.5)}>
        <HopingScene />
      </Sequence>
      <Sequence from={S(43.5)} durationInFrames={S(5)}>
        <DraftScene />
      </Sequence>
      <Sequence from={S(48.5)} durationInFrames={S(5.5)}>
        <StillYouScene />
      </Sequence>
      <Sequence from={S(54)} durationInFrames={S(5.5)}>
        <StepsScene />
      </Sequence>
      <Sequence from={S(59.5)} durationInFrames={S(6)}>
        <DontSendScene />
      </Sequence>
      <Sequence from={S(65.5)} durationInFrames={S(4)}>
        <AssistantScene />
      </Sequence>
      <Sequence from={S(69.5)} durationInFrames={S(4)}>
        <GoalScene />
      </Sequence>
      <Sequence from={S(73.5)} durationInFrames={S(4)}>
        <PauseScene />
      </Sequence>
      <Sequence from={S(77.5)} durationInFrames={S(3)}>
        <PayoffScene />
      </Sequence>
      <Sequence from={S(80.5)} durationInFrames={S(9.5)}>
        <CtaScene />
      </Sequence>

      {/* Narration */}
      <Audio src={staticFile(narration.audio)} volume={0.9} />

      {/* Sparse tonal SFX at the cuts and beats */}
      <SfxCue at={0} name="bass-hit" volume={0.5} />
      <SfxCue at={S(2)} name="pop" volume={0.42} />
      <SfxCue at={S(4.6)} name="bass-hit" volume={0.44} />
      <SfxCue at={S(7)} name="whoosh" volume={0.36} />
      <SfxCue at={S(12.9)} name="ding" volume={0.4} />
      <SfxCue at={S(14.5)} name="whoosh" volume={0.34} />
      <SfxCue at={S(15.5)} name="bass-hit" volume={0.46} />
      <SfxCue at={S(19)} name="whoosh" volume={0.34} />
      <SfxCue at={S(19.4)} name="bass-hit" volume={0.44} />
      <SfxCue at={S(21.5)} name="whoosh" volume={0.34} />
      <SfxCue at={S(25)} name="whoosh" volume={0.36} />
      <SfxCue at={S(25.5)} name="bass-hit" volume={0.46} />
      <SfxCue at={S(30)} name="whoosh" volume={0.36} />
      <SfxCue at={S(30.5)} name="bass-hit" volume={0.46} />
      <SfxCue at={S(33.4)} name="tick" volume={0.4} />
      <SfxCue at={S(35)} name="whoosh" volume={0.34} />
      <SfxCue at={S(37.8)} name="pop" volume={0.44} />
      <SfxCue at={S(39)} name="whoosh" volume={0.34} />
      <SfxCue at={S(41.7)} name="ding" volume={0.42} />
      <SfxCue at={S(43.5)} name="whoosh" volume={0.36} />
      <SfxCue at={S(44.7)} name="bass-hit" volume={0.46} />
      <SfxCue at={S(46.8)} name="pop" volume={0.44} />
      <SfxCue at={S(48.5)} name="whoosh" volume={0.34} />
      <SfxCue at={S(50)} name="tick" volume={0.4} />
      <SfxCue at={S(54)} name="whoosh" volume={0.34} />
      <SfxCue at={S(55.9)} name="pop" volume={0.42} />
      <SfxCue at={S(59.5)} name="whoosh" volume={0.34} />
      <SfxCue at={S(61.3)} name="bass-hit" volume={0.46} />
      <SfxCue at={S(65.5)} name="whoosh" volume={0.34} />
      <SfxCue at={S(66.5)} name="bass-hit" volume={0.48} />
      <SfxCue at={S(69.9)} name="tick" volume={0.4} />
      <SfxCue at={S(71)} name="bass-hit" volume={0.46} />
      <SfxCue at={S(73.6)} name="tick" volume={0.4} />
      <SfxCue at={S(76.7)} name="bass-hit" volume={0.5} />
      <SfxCue at={S(78.7)} name="bass-hit" volume={0.46} />
      <SfxCue at={S(80.7)} name="riser" volume={0.44} />
      <SfxCue at={S(82.5)} name="bass-hit" volume={0.5} />
      <SfxCue at={S(84.5)} name="ding" volume={0.4} />

      {/* Word-synced captions, ink on paper */}
      <KaraokeCaption
        words={narration.words}
        wordsPerLine={4}
        bottom={330}
        textSize={62}
        highlightColor={RED}
        baseColor={INK}
        textShadow="none"
        hidden={onEndCard}
      />
    </AbsoluteFill>
  );
};

export default AiMistake;
