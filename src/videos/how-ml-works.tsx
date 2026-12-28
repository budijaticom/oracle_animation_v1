import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {theme} from '../theme';
import {Backdrop} from '../components/primitives/Backdrop';
import {FadeSlide} from '../components/primitives/FadeSlide';
import {SVGFrame} from '../components/primitives/SVGFrame';
import {StepPill} from '../components/primitives/StepPill';
import {KaraokeCaption} from '../components/primitives/KaraokeCaption';
import {SfxCue} from '../audio/SfxCue';
import type {Narration} from '../audio/types';
import DataStack from '../components/brand/DataStack';
import NeuralNetwork from '../components/brand/NeuralNetwork';
import Spark from '../components/brand/Spark';
import {LearningCurve} from '../components/brand/LearningCurve';
import narrationJson from '../../public/narration/howml/narration.json';

const narration = narrationJson as Narration;

/**
 * "How machine learning works" — 15s vertical TikTok explainer.
 * 1080x1920 @ 30fps, 450 frames. Text/UI key content stays inside a vertical
 * safe area (210px top, 360px bottom) so TikTok controls don't cover it.
 */

const SCENE_STYLE: React.CSSProperties = {
  padding: '210px 80px 360px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  fontFamily: theme.fonts.sans,
};

/** Crossfades a scene in/out over 8 frames (relative to its Sequence). */
const SceneShell: React.FC<{duration: number; enter?: boolean; children: React.ReactNode}> = ({
  duration,
  enter = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const opacity = enter
    ? interpolate(
        frame,
        [0, 8, duration - 8, duration],
        [0, 1, 1, 0],
        {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
      )
    : interpolate(frame, [duration - 8, duration], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const translateY = enter
    ? interpolate(frame, [0, 10], [26, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  return (
    <AbsoluteFill style={{opacity, transform: `translateY(${translateY}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

/** One animated headline line. */
const TitleLine: React.FC<{
  delay?: number;
  size?: number;
  color?: string;
  /** no entrance — fully visible from the scene's first frame (hooks). */
  instant?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({delay = 0, size = 120, color = theme.colors.text, instant = false, style, children}) => {
  const inner = (
    <div
      style={{
        fontSize: size,
        fontWeight: 800,
        lineHeight: 0.98,
        letterSpacing: '-0.035em',
        color,
        textAlign: 'center',
        ...style,
      }}
    >
      {children}
    </div>
  );
  if (instant) return inner;
  return (
    <FadeSlide delay={delay} distance={44} direction="down">
      {inner}
    </FadeSlide>
  );
};

const StageBackground: React.FC = () => {
  return (
    <AbsoluteFill>
      <Backdrop variant="gradient" />
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 34%, rgba(56,189,248,0.16), transparent 52%), radial-gradient(circle at 82% 88%, rgba(167,139,250,0.15), transparent 50%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${theme.colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.grid} 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------------------------- Hook ---------------------------------- */

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 10) * 0.03;

  return (
    <SceneShell duration={80} enter={false}>
      <AbsoluteFill style={SCENE_STYLE}>
        <FadeSlide delay={0} distance={24} direction="down">
          <StepPill label="Machine learning · 15 sec" color={theme.colors.warn} />
        </FadeSlide>

        <div style={{marginTop: 56, textAlign: 'center'}}>
          <TitleLine instant size={86} color={theme.colors.textDim}>
            How does
          </TitleLine>
          <TitleLine instant size={186} style={{marginTop: 10}}>
            <span style={{color: theme.colors.accent}}>AI</span> learn?
          </TitleLine>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 600,
              height: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              viewBox="0 0 600 600"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                transform: `rotate(${frame * 0.8}deg)`,
              }}
            >
              <circle
                cx="300"
                cy="300"
                r="280"
                stroke="rgba(56,189,248,0.25)"
                strokeWidth="3"
                strokeDasharray="18 22"
                fill="none"
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                width: 470,
                height: 470,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(56,189,248,0.18), rgba(56,189,248,0) 70%)',
                transform: `scale(${pulse})`,
              }}
            />
            <SVGFrame size={430} delay={10} float>
              <NeuralNetwork
                style={{
                  color: theme.colors.accent,
                  width: '100%',
                  height: '100%',
                  filter: 'drop-shadow(0 0 40px rgba(56,189,248,0.45))',
                }}
              />
            </SVGFrame>
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* -------------------------------- Step 1: data ---------------------------- */

const DATA_CHIPS: {label: string; color: string}[] = [
  {label: 'Photos', color: theme.colors.accent},
  {label: 'Text', color: theme.colors.accent2},
  {label: 'Numbers', color: theme.colors.ok},
];

const DataScene: React.FC = () => {
  return (
    <SceneShell duration={96}>
      <AbsoluteFill style={SCENE_STYLE}>
        <StepPill label="Step 1 · Data" color={theme.colors.accent} />

        <div style={{marginTop: 44, textAlign: 'center'}}>
          <TitleLine delay={4} size={140}>
            Feed it
          </TitleLine>
          <TitleLine delay={9} size={140} color={theme.colors.accent} style={{marginTop: 4}}>
            examples
          </TitleLine>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 44,
          }}
        >
          <SVGFrame size={320} delay={10} float>
            <DataStack
              style={{
                color: theme.colors.accent,
                width: '100%',
                height: '100%',
                filter: 'drop-shadow(0 0 36px rgba(56,189,248,0.4))',
              }}
            />
          </SVGFrame>

          <div style={{display: 'flex', gap: 22}}>
            {DATA_CHIPS.map((chip, i) => (
              <FadeSlide key={chip.label} delay={18 + i * 7} distance={36} direction="down">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '22px 30px',
                    borderRadius: 24,
                    background: theme.colors.panel,
                    border: `1px solid ${theme.colors.panelBorder}`,
                    boxShadow: theme.shadows.panel,
                    color: theme.colors.text,
                    fontSize: 40,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      background: chip.color,
                      boxShadow: `0 0 16px ${chip.color}`,
                    }}
                  />
                  {chip.label}
                </div>
              </FadeSlide>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* -------------------------------- Step 2: loop ---------------------------- */

const LOOP_STOPS = [-90, 30, 150];
const LOOP_LABELS = ['Guess', 'Check', 'Adjust'];
const LOOP_COLORS = [theme.colors.accent, theme.colors.accent2, theme.colors.ok];
const LOOP_POSITIONS = LOOP_STOPS.map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return {
    x: 380 + 254 * Math.cos(rad),
    y: 380 + 254 * Math.sin(rad),
  };
});

const LoopScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = 116;
  const angleDeg = -90 + (frame / duration) * 720; // two full loops
  const rad = (angleDeg * Math.PI) / 180;
  const cx = 380 + 254 * Math.cos(rad);
  const cy = 380 + 254 * Math.sin(rad);

  const norm = ((angleDeg % 360) + 360) % 360;
  let active = 0;
  let best = Infinity;
  LOOP_STOPS.forEach((stop, i) => {
    const s = ((stop % 360) + 360) % 360;
    const d = Math.min(Math.abs(norm - s), 360 - Math.abs(norm - s));
    if (d < best) {
      best = d;
      active = i;
    }
  });
  const activeColor = LOOP_COLORS[active];

  return (
    <SceneShell duration={duration}>
      <AbsoluteFill style={SCENE_STYLE}>
        <StepPill label="Step 2 · Pattern" color={theme.colors.accent2} />

        <div style={{marginTop: 44, textAlign: 'center'}}>
          <TitleLine delay={4} size={112}>
            <span style={{color: theme.colors.accent}}>Guess.</span>{' '}
            <span style={{color: theme.colors.accent2}}>Check.</span>
          </TitleLine>
          <TitleLine delay={9} size={112} style={{marginTop: 4}}>
            <span style={{color: theme.colors.ok}}>Adjust.</span>
          </TitleLine>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FadeSlide delay={8} distance={40} direction="down">
            <div style={{position: 'relative', width: 760, height: 760}}>
              <svg
                viewBox="0 0 760 760"
                style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
              >
                <circle
                  cx="380"
                  cy="380"
                  r="254"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="3"
                  strokeDasharray="10 16"
                  fill="none"
                />
                <polygon
                  points={LOOP_POSITIONS.map((pos) => `${pos.x},${pos.y}`).join(' ')}
                  fill="none"
                  stroke="rgba(255,255,255,0.10)"
                  strokeWidth="3"
                />
                <circle
                  cx={LOOP_POSITIONS[active].x}
                  cy={LOOP_POSITIONS[active].y}
                  r="58"
                  stroke={activeColor}
                  strokeOpacity="0.35"
                  strokeWidth="2"
                  fill="none"
                />
                <circle cx={cx} cy={cy} r="26" fill={activeColor} opacity="0.22" />
                <circle cx={cx} cy={cy} r="13" fill={activeColor} />
              </svg>

              {/* center model node */}
              <div
                style={{
                  position: 'absolute',
                  left: 380,
                  top: 380,
                  transform: 'translate(-50%, -50%)',
                  width: 250,
                  height: 250,
                  borderRadius: '50%',
                  background: theme.colors.panel,
                  border: `1px solid ${theme.colors.panelBorder}`,
                  boxShadow: theme.shadows.panel,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <NeuralNetwork
                  style={{width: 132, height: 132, color: theme.colors.accent2}}
                />
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    letterSpacing: '0.18em',
                    color: theme.colors.textDim,
                  }}
                >
                  MODEL
                </div>
              </div>

              {/* loop labels */}
              {LOOP_LABELS.map((label, i) => {
                const pos = LOOP_POSITIONS[i];
                const isActive = active === i;
                const color = LOOP_COLORS[i];
                return (
                  <div
                    key={label}
                    style={{
                      position: 'absolute',
                      left: pos.x,
                      top: pos.y,
                      transform: `translate(-50%, -50%) scale(${isActive ? 1.12 : 1})`,
                      padding: '16px 26px',
                      borderRadius: 999,
                      border: `2px solid ${isActive ? color : 'rgba(255,255,255,0.16)'}`,
                      background: isActive ? '#101f33' : theme.colors.panel,
                      color: isActive ? color : theme.colors.textDim,
                      fontSize: 36,
                      fontWeight: 800,
                      letterSpacing: '-0.01em',
                      whiteSpace: 'nowrap',
                      boxShadow: isActive ? `0 0 28px ${color}55` : 'none',
                    }}
                  >
                    {label}
                  </div>
                );
              })}
            </div>
          </FadeSlide>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------- Step 3: repeat --------------------------- */

const RepeatScene: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [12, 76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const accuracy = Math.round(interpolate(progress, [0, 1], [38, 97]));

  return (
    <SceneShell duration={96}>
      <AbsoluteFill style={SCENE_STYLE}>
        <StepPill label="Step 3 · Repeat" color={theme.colors.ok} />

        <div style={{marginTop: 44, textAlign: 'center'}}>
          <TitleLine delay={4} size={136}>
            Repeat,
          </TitleLine>
          <TitleLine delay={9} size={92} style={{marginTop: 8}}>
            millions of times
          </TitleLine>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FadeSlide delay={12} distance={40} direction="down">
            <div
              style={{
                width: 920,
                padding: '44px 48px',
                borderRadius: 40,
                background: theme.colors.panel,
                border: `1px solid ${theme.colors.panelBorder}`,
                boxShadow: theme.shadows.panel,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: theme.colors.textDim,
                    paddingBottom: 14,
                  }}
                >
                  Accuracy
                </div>
                <div
                  style={{
                    fontSize: 110,
                    fontWeight: 800,
                    color: theme.colors.ok,
                    lineHeight: 1,
                    letterSpacing: '-0.04em',
                  }}
                >
                  {accuracy}%
                </div>
              </div>

              <LearningCurve progress={progress} color={theme.colors.ok} />
            </div>
          </FadeSlide>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* --------------------------------- Outro ---------------------------------- */

const OutroScene: React.FC = () => {
  return (
    <SceneShell duration={94}>
      <AbsoluteFill style={SCENE_STYLE}>
        <StepPill label="That's it" color={theme.colors.warn} />

        <div style={{marginTop: 44, textAlign: 'center'}}>
          <TitleLine delay={5} size={120}>
            <span style={{color: theme.colors.accent}}>Data</span> in.
          </TitleLine>
          <TitleLine delay={10} size={120} style={{marginTop: 4}}>
            <span style={{color: theme.colors.ok}}>Patterns</span> out.
          </TitleLine>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 420,
              height: 420,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                width: 360,
                height: 360,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(56,189,248,0.18), rgba(56,189,248,0) 70%)',
              }}
            />
            <SVGFrame size={280} delay={14} float>
              <NeuralNetwork
                style={{
                  color: theme.colors.accent,
                  width: '100%',
                  height: '100%',
                  filter: 'drop-shadow(0 0 32px rgba(56,189,248,0.4))',
                }}
              />
            </SVGFrame>
            <Spark
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                width: 84,
                height: 84,
                color: theme.colors.warn,
                opacity: 0.9,
              }}
            />
            <Spark
              style={{
                position: 'absolute',
                bottom: 44,
                left: 4,
                width: 52,
                height: 52,
                color: theme.colors.accent2,
                opacity: 0.8,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------- Composition ------------------------------ */

export const HowMLWorks: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: theme.colors.bg}}>
      <StageBackground />
      <Sequence from={0} durationInFrames={80}>
        <HookScene />
      </Sequence>
      <Sequence from={72} durationInFrames={96}>
        <DataScene />
      </Sequence>
      <Sequence from={160} durationInFrames={116}>
        <LoopScene />
      </Sequence>
      <Sequence from={268} durationInFrames={96}>
        <RepeatScene />
      </Sequence>
      <Sequence from={356} durationInFrames={94}>
        <OutroScene />
      </Sequence>

      {/* Audio: narration + SFX cues */}
      <Audio src={staticFile(narration.audio)} />
      <SfxCue at={0} name="bass-hit" volume={0.55} />
      <SfxCue at={64} name="whoosh" volume={0.3} />
      <SfxCue at={152} name="whoosh" volume={0.3} />
      <SfxCue at={260} name="whoosh" volume={0.3} />
      <SfxCue at={348} name="shimmer" volume={0.35} />
      <SfxCue at={356} name="whoosh" volume={0.3} />

      {/* Word-synced captions over all scenes */}
      <KaraokeCaption words={narration.words} bottom={340} />
    </AbsoluteFill>
  );
};
