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
import {ToonComposition} from '@anime-studio/remotion';
import type {SceneAssets, SceneDoc} from '@anime-studio/core';
import sceneJson from '../toon/ai-replace.scene.json';
import juneJson from '../toon/june.toon.json';
import unitJson from '../toon/unit.toon.json';
import {theme} from '../theme';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import narrationJson from '../../public/narration/aireplace/narration.json';

const narration = narrationJson as Narration;
const aiScene = sceneJson as unknown as SceneDoc;
const aiAssets: SceneAssets = {
  characters: {
    june: juneJson as unknown as SceneAssets['characters'][string],
    unit: unitJson as unknown as SceneAssets['characters'][string],
  },
};

/**
 * "Can AI replace human work?" — 44s vertical explainer.
 * 1080x1920 @ 30fps, 1320 frames.
 *
 * Design reference: 1970s technical report / risograph print — cream paper,
 * black ink, ONE accent (signal red), hard offset shadows, mono figure labels.
 * The animeStudio characters (June, the human worker; Unit, the AI robot) act
 * out the lower band; the typography band sits above them (y 96–750) so the
 * two never collide. Beat timings follow
 * public/narration/aireplace/narration.json (voice: en-US-AndrewNeural).
 */

const PAPER = '#efe6d4';
const PAPER_DEEP = '#e5d9c0';
const CARD = '#f7f0e1';
const INK = '#191713';
const RED = '#e23d1f';
const INK_SOFT = 'rgba(25,23,19,0.55)';
const MONO = "'DejaVu Sans Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Seconds → composition frame (fps 30). */
const S = (seconds: number) => Math.round(seconds * 30);

/** Spring that stays at 0 before its start frame. */
const springAt = (frame: number, fps: number, at: number, damping = 14, stiffness = 240) => {
  if (frame < at) return 0;
  return spring({frame: frame - at, fps, config: {damping, stiffness, mass: 0.7}});
};

/** Stamp-in style: hard appearance (no fade), quick rise + settle. */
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

/**
 * Typography band: the top of the poster (y 96–760). The animeStudio scene
 * below (chart top ~758, characters from ~860) stays clear.
 */
const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      height: 760,
      boxSizing: 'border-box',
      padding: '118px 64px 0',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      fontFamily: theme.fonts.sans,
      color: INK,
    }}
  >
    {children}
  </div>
);

const SceneChrome: React.FC<{label: string; no: string}> = ({label, no}) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: `3px solid ${INK}`,
      paddingBottom: 14,
      marginBottom: 20,
      fontFamily: MONO,
      fontSize: 24,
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
      padding: '8px 16px 6px',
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
      fontSize: 26,
      fontWeight: 700,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
    }}
  >
    {children}
  </span>
);

const KickerRow: React.FC<{badge?: string; children: React.ReactNode}> = ({badge, children}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
    {badge ? <Badge>{badge}</Badge> : <span style={{width: 22, height: 22, background: RED}} />}
    <Kicker>{children}</Kicker>
  </div>
);

/* ------------------------------ 1. Hook: the question ---------------------- */

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const take = springAt(frame, fps, 0, 12, 260);
  const underline = interpolate(frame, [24, 36], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="Field notes — AI at work" no="01 / 11" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <Kicker>a 44-second field note</Kicker>
        <div
          style={{
            marginTop: 16,
            fontSize: 126,
            fontWeight: 800,
            letterSpacing: '-0.05em',
            lineHeight: 0.9,
            whiteSpace: 'nowrap',
          }}
        >
          CAN AI
        </div>
        <div
          style={{
            marginTop: 10,
            display: 'flex',
            alignItems: 'baseline',
            gap: 24,
          }}
        >
          <div
            style={{
              fontSize: 206,
              fontWeight: 800,
              letterSpacing: '-0.06em',
              lineHeight: 0.85,
              color: RED,
              textShadow: `11px 11px 0 ${INK}`,
              whiteSpace: 'nowrap',
              transform: `scale(${interpolate(take, [0, 1], [1.1, 1])})`,
              transformOrigin: 'left center',
            }}
          >
            TAKE
          </div>
          <div
            style={{
              position: 'relative',
              fontSize: 58,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              whiteSpace: 'nowrap',
              paddingBottom: 8,
            }}
          >
            YOUR JOB?
            <span
              style={{
                position: 'absolute',
                left: -4,
                right: -4,
                bottom: -4,
                height: 10,
                background: RED,
                transformOrigin: 'left center',
                transform: `scaleX(${underline}) rotate(-1deg)`,
              }}
            />
          </div>
        </div>
      </div>
    </Stage>
  );
};

/* --------------------------- 2. "For the repetitive parts" ------------------ */

const RepetitiveScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 0, 15, 240);
  const sYes = springAt(frame, fps, 34, 11, 270);

  return (
    <Stage>
      <SceneChrome label="The short answer" no="02 / 11" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div
          style={{
            fontSize: 84,
            fontWeight: 800,
            letterSpacing: '-0.045em',
            lineHeight: 0.95,
            ...stamp(s1),
          }}
        >
          FOR THE
        </div>
        <div
          style={{
            marginTop: 12,
            marginLeft: 4,
            alignSelf: 'flex-start',
            background: INK,
            color: PAPER,
            padding: '16px 38px 8px',
            transform: `rotate(-2deg) translateX(${interpolate(s1, [0, 1], [-320, 0])}px)`,
            opacity: s1 > 0 ? 1 : 0,
            boxShadow: `10px 10px 0 ${RED}`,
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: 108,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            REPETITIVE
          </span>
          <span
            style={{
              display: 'block',
              fontSize: 54,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
              marginTop: 8,
              paddingBottom: 6,
            }}
          >
            parts —
          </span>
        </div>
        <div
          style={{
            marginTop: 26,
            alignSelf: 'flex-end',
            border: `8px solid ${RED}`,
            color: RED,
            fontFamily: theme.fonts.sans,
            fontWeight: 800,
            fontSize: 128,
            lineHeight: 1,
            padding: '2px 22px 12px',
            transform: `rotate(-6deg) scale(${interpolate(sYes, [0, 1], [1.4, 1])})`,
            opacity: frame >= 34 ? 1 : 0,
          }}
        >
          YES.
        </div>
      </div>
    </Stage>
  );
};

/* ------------------------ 3. Fast + doesn't get tired ----------------------- */

const FAST_TASKS = [
  {label: 'TYPING', at: 7},
  {label: 'SORTING', at: 34},
  {label: 'REPORTS', at: 59},
];

const FastScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sFast = springAt(frame, fps, 96, 12, 260);
  const sTired = springAt(frame, fps, 124, 13, 250);
  const clockSweep = interpolate(frame, [8, 180], [0, 600], CLAMP);

  return (
    <Stage>
      <SceneChrome label="What it's good at" no="03 / 11" />
      <KickerRow>The repetitive stuff</KickerRow>
      <div style={{display: 'flex', gap: 16, marginTop: 30}}>
        {FAST_TASKS.map((task) => {
          const s = springAt(frame, fps, task.at, 14, 240);
          return (
            <div
              key={task.label}
              style={{
                border: `4px solid ${INK}`,
                background: s > 0 ? CARD : 'transparent',
                color: INK,
                boxShadow: s > 0 ? `7px 7px 0 ${INK}` : 'none',
                padding: '14px 24px 10px',
                fontFamily: MONO,
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: '0.06em',
                whiteSpace: 'nowrap',
                ...stamp(s),
              }}
            >
              {task.label}
            </div>
          );
        })}
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
        }}
      >
        <div
          style={{
            fontSize: 198,
            fontWeight: 800,
            letterSpacing: '-0.06em',
            lineHeight: 0.88,
            color: RED,
            whiteSpace: 'nowrap',
            ...stamp(sFast, 'left bottom'),
          }}
        >
          FAST<span style={{color: INK}}>.</span>
        </div>
        <div
          style={{
            marginTop: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            opacity: frame >= 124 ? 1 : 0,
            transform: `translateY(${interpolate(sTired, [0, 1], [36, 0])}px)`,
          }}
        >
          <svg viewBox="0 0 120 120" style={{width: 96, height: 96, flexShrink: 0}}>
            <circle cx="60" cy="60" r="52" fill={CARD} stroke={INK} strokeWidth="6" />
            <line x1="60" y1="60" x2="60" y2="22" stroke={INK} strokeWidth="6" strokeLinecap="square" />
            <line
              x1="60"
              y1="60"
              x2={60 + 30 * Math.cos((clockSweep * Math.PI) / 180 - Math.PI / 2)}
              y2={60 + 30 * Math.sin((clockSweep * Math.PI) / 180 - Math.PI / 2)}
              stroke={RED}
              strokeWidth="6"
              strokeLinecap="square"
            />
          </svg>
          <span
            style={{
              fontSize: 84,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            NEVER TIRED.
          </span>
        </div>
      </div>
    </Stage>
  );
};

/* --------------------------- 4. The concrete example ------------------------ */

const PagesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sAI = springAt(frame, fps, 4, 15, 240);
  const sHuman = springAt(frame, fps, 118, 15, 240);
  const pages = Math.floor(interpolate(frame, [24, 92], [0, 300], CLAMP));

  return (
    <Stage>
      <SceneChrome label="One concrete example" no="04 / 11" />
      <div style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20}}>
        <Badge>EXAMPLE</Badge>
        <Kicker>Summarising 300 pages</Kicker>
      </div>

      <div
        style={{
          background: PAPER_DEEP,
          border: `4px solid ${INK}`,
          boxShadow: `11px 11px 0 ${INK}`,
          padding: '18px 26px 18px',
          transform: 'rotate(-0.8deg)',
          ...stamp(sAI),
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: MONO,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.1em',
            marginBottom: 6,
          }}
        >
          <span>AI JUNIOR ANALYST</span>
          <span style={{color: RED}}>■ ONE PASS</span>
        </div>
        <div
          style={{
            fontSize: 86,
            fontWeight: 800,
            letterSpacing: '-0.05em',
            lineHeight: 0.95,
            whiteSpace: 'nowrap',
          }}
        >
          300 PAGES
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: MONO,
            fontSize: 38,
            fontWeight: 700,
            color: INK,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          read: {String(pages).padStart(3, '0')} / 300
        </div>
        <div
          style={{
            marginTop: 12,
            background: INK,
            color: PAPER,
            padding: '10px 16px 8px',
            fontFamily: MONO,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: '0.05em',
            whiteSpace: 'nowrap',
            opacity: frame >= 92 ? 1 : 0,
          }}
        >
          ✓ SUMMARISED IN <span style={{color: '#ff7a5c'}}>1 MINUTE</span>
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          alignSelf: 'flex-end',
          background: CARD,
          border: `4px solid ${INK}`,
          boxShadow: `8px 8px 0 ${RED}`,
          padding: '12px 24px 12px',
          transform: 'rotate(1.4deg)',
          ...stamp(sHuman, 'right bottom'),
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: INK_SOFT,
            marginBottom: 4,
          }}
        >
          A PERSON
        </div>
        <div
          style={{
            fontSize: 80,
            fontWeight: 800,
            letterSpacing: '-0.05em',
            lineHeight: 0.95,
            whiteSpace: 'nowrap',
          }}
        >
          TAKES A DAY.
        </div>
      </div>
    </Stage>
  );
};

/* ---------------------- 5. The three things it can't do --------------------- */

const THREE_CHIPS = [
  {no: '01', label: 'NOTICE', at: 48},
  {no: '02', label: 'OWN', at: 52},
  {no: '03', label: 'WANT', at: 56},
];

const ThreeThingsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sHead = springAt(frame, fps, 0, 14, 250);
  const sThree = springAt(frame, fps, 30, 10, 280);

  return (
    <Stage>
      <SceneChrome label="The limit" no="05 / 11" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 26, ...stamp(sHead)}}>
          <div
            style={{
              fontSize: 250,
              fontWeight: 800,
              lineHeight: 0.8,
              letterSpacing: '-0.06em',
              color: RED,
              textShadow: `12px 12px 0 ${INK}`,
              opacity: frame >= 30 ? 1 : 0,
              transform: `scale(${interpolate(sThree, [0, 1], [1.2, 1])})`,
              transformOrigin: 'left bottom',
            }}
          >
            3
          </div>
          <div
            style={{
              fontSize: 62,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 0.98,
            }}
          >
            THINGS IT
            <br />
            CAN'T DO<span style={{color: RED}}>.</span>
          </div>
        </div>
        <div style={{display: 'flex', gap: 16, marginTop: 34}}>
          {THREE_CHIPS.map((chip) => {
            const s = springAt(frame, fps, chip.at, 13, 260);
            return (
              <div
                key={chip.no}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 12,
                  border: `4px solid ${INK}`,
                  background: CARD,
                  boxShadow: `6px 6px 0 ${INK}`,
                  padding: '12px 18px 8px',
                  fontFamily: MONO,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  ...stamp(s),
                }}
              >
                <span style={{fontSize: 26, color: RED}}>{chip.no}</span>
                <span style={{fontSize: 32, letterSpacing: '0.04em'}}>{chip.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

/* --------------------------- 6. 01 — Notice --------------------------------- */

const NoticeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sWord = springAt(frame, fps, 12, 12, 270);
  const sSub = springAt(frame, fps, 30, 15, 240);
  const sSub2 = springAt(frame, fps, 44, 15, 240);
  const underline = interpolate(frame, [50, 62], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <Stage>
      <SceneChrome label="What it can't do — 01" no="06 / 11" />
      <KickerRow badge="01">What it can't do</KickerRow>
      <div
        style={{
          marginTop: 16,
          fontSize: 196,
          fontWeight: 800,
          letterSpacing: '-0.055em',
          lineHeight: 0.86,
          whiteSpace: 'nowrap',
          ...stamp(sWord, 'left bottom'),
        }}
      >
        NOTICE
      </div>
      <div
        style={{
          marginTop: 12,
          fontSize: 62,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 1.02,
          ...stamp(sSub),
        }}
      >
        THE PROBLEM
      </div>
      <div style={{fontSize: 62, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.08}}>
        <span
          style={{
            position: 'relative',
            display: 'inline-block',
            opacity: sSub2 > 0 ? 1 : 0,
            transform: `translateY(${interpolate(sSub2, [0, 1], [30, 0])}px)`,
          }}
        >
          NOBODY ASKED ABOUT.
          <span
            style={{
              position: 'absolute',
              left: -4,
              right: -4,
              bottom: -6,
              height: 12,
              background: RED,
              transformOrigin: 'left center',
              transform: `scaleX(${underline}) rotate(-0.8deg)`,
            }}
          />
        </span>
      </div>
    </Stage>
  );
};

/* ----------------------------- 7. 02 — Own ---------------------------------- */

const OwnScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sOwn = springAt(frame, fps, 14, 12, 270);
  const sResult = springAt(frame, fps, 24, 15, 240);
  const sYou = springAt(frame, fps, 50, 11, 280);

  return (
    <Stage>
      <SceneChrome label="What it can't do — 02" no="07 / 11" />
      <KickerRow badge="02">What it can't do</KickerRow>
      <div
        style={{
          marginTop: 12,
          fontSize: 218,
          fontWeight: 800,
          letterSpacing: '-0.055em',
          lineHeight: 0.86,
          whiteSpace: 'nowrap',
          ...stamp(sOwn, 'left bottom'),
        }}
      >
        OWN
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 84,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 0.95,
          whiteSpace: 'nowrap',
          ...stamp(sResult),
        }}
      >
        THE RESULT.
      </div>
      <div
        style={{
          marginTop: 14,
          alignSelf: 'flex-end',
          background: RED,
          color: PAPER,
          fontFamily: theme.fonts.sans,
          fontWeight: 800,
          fontSize: 92,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          padding: '8px 28px 12px',
          whiteSpace: 'nowrap',
          boxShadow: `8px 8px 0 ${INK}`,
          opacity: frame >= 50 ? 1 : 0,
          transform: `rotate(-3deg) scale(${interpolate(sYou, [0, 1], [1.35, 1])})`,
          transformOrigin: 'center center',
        }}
      >
        YOU DO.
      </div>
    </Stage>
  );
};

/* ----------------------------- 8. 03 — Want --------------------------------- */

const WantScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sWant = springAt(frame, fps, 6, 12, 270);
  const slash = interpolate(frame, [14, 22], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const sWork = springAt(frame, fps, 30, 13, 250);

  return (
    <Stage>
      <SceneChrome label="What it can't do — 03" no="08 / 11" />
      <KickerRow badge="03">What it can't do</KickerRow>
      <div
        style={{
          marginTop: 8,
          ...stamp(sWant, 'left bottom'),
        }}
      >
        <span
          style={{
            position: 'relative',
            display: 'inline-block',
            fontSize: 300,
            fontWeight: 800,
            letterSpacing: '-0.06em',
            lineHeight: 0.82,
            color: 'transparent',
            WebkitTextStroke: `6px ${INK}`,
            whiteSpace: 'nowrap',
          }}
        >
          WANT
          <span
            style={{
              position: 'absolute',
              left: -14,
              right: -14,
              top: '46%',
              height: 30,
              background: RED,
              transformOrigin: 'left center',
              transform: `rotate(-7deg) scaleX(${slash})`,
            }}
          />
        </span>
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 90,
          fontWeight: 800,
          letterSpacing: '-0.045em',
          lineHeight: 0.95,
          whiteSpace: 'nowrap',
          ...stamp(sWork),
        }}
      >
        THE WORK<span style={{color: RED}}>.</span>
      </div>
    </Stage>
  );
};

/* --------------------------- 9. The real answer ----------------------------- */

const PartnershipScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sRepl = springAt(frame, fps, 2, 15, 240);
  const strike = interpolate(frame, [38, 52], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const sPartner = springAt(frame, fps, 84, 10, 280);

  return (
    <Stage>
      <SceneChrome label="So — the real answer" no="09 / 11" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <KickerRow>The answer isn't</KickerRow>
        <div style={{marginTop: 18, ...stamp(sRepl)}}>
          <span
            style={{
              position: 'relative',
              display: 'inline-block',
              fontSize: 124,
              fontWeight: 800,
              letterSpacing: '-0.05em',
              lineHeight: 0.92,
              whiteSpace: 'nowrap',
              opacity: frame >= 84 ? 0.42 : 1,
            }}
          >
            REPLACEMENT.
            <span
              style={{
                position: 'absolute',
                left: -12,
                right: -12,
                top: '50%',
                height: 18,
                background: RED,
                transformOrigin: 'left center',
                transform: `rotate(-2deg) scaleX(${strike})`,
              }}
            />
          </span>
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 132,
            fontWeight: 800,
            letterSpacing: '-0.05em',
            lineHeight: 0.9,
            color: RED,
            textShadow: `10px 10px 0 ${INK}`,
            whiteSpace: 'nowrap',
            opacity: frame >= 84 ? 1 : 0,
            transform: `scale(${interpolate(sPartner, [0, 1], [1.3, 1])})`,
            transformOrigin: 'left center',
          }}
        >
          PARTNERSHIP.
        </div>
      </div>
    </Stage>
  );
};

/* --------------------------- 10. The partnership ---------------------------- */

const DivisionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sBand1 = springAt(frame, fps, 6, 15, 240);
  const sBand2 = springAt(frame, fps, 62, 15, 240);

  return (
    <Stage>
      <SceneChrome label="The partnership" no="10 / 11" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div
          style={{
            background: CARD,
            border: `4px solid ${INK}`,
            boxShadow: `9px 9px 0 ${INK}`,
            padding: '14px 28px 18px',
            transform: 'rotate(-0.7deg)',
            ...stamp(sBand1),
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: INK_SOFT,
            }}
          >
            UNIT — AI
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: 88,
              fontWeight: 800,
              letterSpacing: '-0.05em',
              lineHeight: 0.95,
              whiteSpace: 'nowrap',
            }}
          >
            THE REPETITION.
          </div>
        </div>
        <div
          style={{
            marginTop: 24,
            background: RED,
            border: `4px solid ${INK}`,
            boxShadow: `9px 9px 0 ${INK}`,
            color: PAPER,
            padding: '14px 28px 18px',
            transform: 'rotate(0.7deg)',
            ...stamp(sBand2, 'left bottom'),
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: 'rgba(239,230,212,0.85)',
            }}
          >
            JUNE — YOU
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: 88,
              fontWeight: 800,
              letterSpacing: '-0.05em',
              lineHeight: 0.95,
              whiteSpace: 'nowrap',
            }}
          >
            THE THINKING.
          </div>
        </div>
      </div>
    </Stage>
  );
};

/* ----------------------------- 11. End card / CTA --------------------------- */

const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = springAt(frame, fps, 4, 15, 240);
  const s2 = springAt(frame, fps, 42, 13, 250);
  const sChip = springAt(frame, fps, 64, 10, 280);
  const sCta = springAt(frame, fps, 96, 15, 240);

  return (
    <Stage>
      <SceneChrome label="Field notes — AI at work" no="11 / 11" />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div
          style={{
            fontSize: 78,
            fontWeight: 800,
            letterSpacing: '-0.05em',
            lineHeight: 0.94,
            whiteSpace: 'nowrap',
            ...stamp(s1),
          }}
        >
          THE JOBS THAT CHANGE
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 138,
            fontWeight: 800,
            letterSpacing: '-0.055em',
            lineHeight: 0.86,
            color: RED,
            textShadow: `11px 11px 0 ${INK}`,
            whiteSpace: 'nowrap',
            ...stamp(s2),
          }}
        >
          ARE THE ONES
        </div>
        <div
          style={{
            marginTop: 24,
            alignSelf: 'flex-start',
            background: INK,
            color: PAPER,
            padding: '12px 32px 0',
            boxShadow: `9px 9px 0 ${RED}`,
            opacity: frame >= 64 ? 1 : 0,
            transform: `rotate(-1.5deg) scale(${interpolate(sChip, [0, 1], [1.22, 1])})`,
            transformOrigin: 'left center',
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: 84,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1.12,
              whiteSpace: 'nowrap',
            }}
          >
            THAT WAIT.
          </span>
        </div>
        <div
          style={{
            marginTop: 32,
            opacity: frame >= 96 ? 1 : 0,
            transform: `translateY(${interpolate(sCta, [0, 1], [24, 0])}px)`,
          }}
        >
          <Kicker>new field notes on AI at work — follow</Kicker>
        </div>
      </div>
    </Stage>
  );
};

/* ------------------------------- Composition ------------------------------- */

export const AiReplace: React.FC = () => {
  const frame = useCurrentFrame();
  // End card (frame 1125+): the stage headline types out the final sentence
  // word-for-word in sync with the voice, so repeating it in the karaoke
  // caption band just doubles the text (redundant at f1170).
  const onEndCard = frame >= 1125;

  return (
    <AbsoluteFill style={{backgroundColor: PAPER}}>
      {/* animeStudio characters: June (human) + Unit (robot) acting the scene */}
      <ToonComposition scene={aiScene} assets={aiAssets} />

      {/* Typography band — one beat per narration line, hard cuts */}
      <Sequence from={0} durationInFrames={66}>
        <HookScene />
      </Sequence>
      <Sequence from={66} durationInFrames={93}>
        <RepetitiveScene />
      </Sequence>
      <Sequence from={159} durationInFrames={183}>
        <FastScene />
      </Sequence>
      <Sequence from={342} durationInFrames={186}>
        <PagesScene />
      </Sequence>
      <Sequence from={528} durationInFrames={75}>
        <ThreeThingsScene />
      </Sequence>
      <Sequence from={603} durationInFrames={105}>
        <NoticeScene />
      </Sequence>
      <Sequence from={708} durationInFrames={84}>
        <OwnScene />
      </Sequence>
      <Sequence from={792} durationInFrames={72}>
        <WantScene />
      </Sequence>
      <Sequence from={864} durationInFrames={144}>
        <PartnershipScene />
      </Sequence>
      <Sequence from={1008} durationInFrames={117}>
        <DivisionScene />
      </Sequence>
      <Sequence from={1125} durationInFrames={195}>
        <EndScene />
      </Sequence>

      {/* Narration */}
      <Audio src={staticFile(narration.audio)} volume={0.9} />

      {/* SFX cues — every sound in public/sfx is peak-normalised to -1 dBFS,
          so these volumes are relative to the voice, not to raw synth gain.
          Only tonal one-shots: pop, whoosh, bass-hit, ding, tick. */}
      <SfxCue at={0} name="bass-hit" volume={0.5} />
      <SfxCue at={30} name="tick" volume={0.38} />
      <SfxCue at={66} name="whoosh" volume={0.36} />
      <SfxCue at={100} name="pop" volume={0.5} />
      <SfxCue at={166} name="tick" volume={0.4} />
      <SfxCue at={193} name="tick" volume={0.4} />
      <SfxCue at={218} name="tick" volume={0.42} />
      <SfxCue at={255} name="bass-hit" volume={0.48} />
      <SfxCue at={283} name="ding" volume={0.4} />
      <SfxCue at={346} name="pop" volume={0.48} />
      <SfxCue at={368} name="tick" volume={0.36} />
      <SfxCue at={388} name="tick" volume={0.36} />
      <SfxCue at={432} name="tick" volume={0.4} />
      <SfxCue at={460} name="bass-hit" volume={0.48} />
      <SfxCue at={531} name="pop" volume={0.48} />
      <SfxCue at={560} name="tick" volume={0.4} />
      <SfxCue at={576} name="tick" volume={0.36} />
      <SfxCue at={580} name="tick" volume={0.36} />
      <SfxCue at={584} name="tick" volume={0.38} />
      <SfxCue at={603} name="whoosh" volume={0.34} />
      <SfxCue at={615} name="pop" volume={0.42} />
      <SfxCue at={653} name="tick" volume={0.38} />
      <SfxCue at={708} name="whoosh" volume={0.34} />
      <SfxCue at={722} name="pop" volume={0.42} />
      <SfxCue at={758} name="pop" volume={0.48} />
      <SfxCue at={798} name="pop" volume={0.44} />
      <SfxCue at={806} name="tick" volume={0.4} />
      <SfxCue at={822} name="pop" volume={0.42} />
      <SfxCue at={864} name="whoosh" volume={0.34} />
      <SfxCue at={902} name="tick" volume={0.42} />
      <SfxCue at={948} name="bass-hit" volume={0.5} />
      <SfxCue at={1014} name="pop" volume={0.46} />
      <SfxCue at={1070} name="bass-hit" volume={0.46} />
      <SfxCue at={1131} name="bass-hit" volume={0.46} />
      <SfxCue at={1189} name="bass-hit" volume={0.44} />
      <SfxCue at={1221} name="ding" volume={0.38} />

      {/* Word-synced captions, ink on paper floor (below the characters' feet).
          3 words per line keeps every line single-line, so the block stays
          clear of the shoes/floor shadow (a 2-line block reached up to the
          feet at bottom=330 when the camera was zoomed). Hidden on the end
          card, where the headline itself is the caption. */}
      <KaraokeCaption
        words={narration.words}
        wordsPerLine={3}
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

export default AiReplace;
