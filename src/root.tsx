import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {FPS, theme, VIDEO_HEIGHT, VIDEO_WIDTH} from './theme';
import {Backdrop} from './components/primitives/Backdrop';
import {Scene} from './components/primitives/Scene';
import {Caption} from './components/primitives/Caption';
import {Card} from './components/primitives/Card';
import {FadeSlide} from './components/primitives/FadeSlide';
import {SVGFrame} from './components/primitives/SVGFrame';
import {Logo} from './components/brand/Logo';
import {ArrowCallout} from './components/brand/ArrowCallout';
import {HowMLWorks} from './videos/how-ml-works';
import {WhyAgentsSmarter} from './videos/why-agents-get-smarter';
import {ToonLab, toonCompositionMeta} from './videos/toon-lab';
import {AiReplace} from './videos/ai-replace';
import {Ghosts} from './videos/ghosts';
import {AiMistake} from './videos/ai-mistake';
import {VectorDb} from './videos/vector-db';
import {TakutGelap} from './videos/takut-gelap';
import {DURATION_FRAMES as TakutGelapFrames} from './videos/takut-gelap-beats';
import {KucingNyawa} from './videos/kucing-nyawa';
import {DURATION_FRAMES as KucingNyawaFrames} from './videos/kucing-nyawa-beats';

/**
 * Sample video that exercises every primitive.
 * Copy this file + register a new <Composition> to start a new video.
 */

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const settle = spring({frame, fps, config: {damping: 14, stiffness: 130}});

  return (
    <AbsoluteFill>
      {/* Logo pops first, then gently floats */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <SVGFrame size={340} delay={0} float>
          <Logo color="#38bdf8" secondary="#a78bfa" />
        </SVGFrame>
      </AbsoluteFill>
      {/* Title slides up a beat later */}
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          width: '100%',
          textAlign: 'center',
          fontFamily: theme.fonts.sans,
          fontSize: 64,
          fontWeight: 700,
          color: '#f2f5fa',
          letterSpacing: '-0.02em',
          opacity: settle,
          transform: `translateY(${interpolate(settle, [0, 1], [30, 0])}px)`,
        }}
      >
        Your Studio Name
      </div>
    </AbsoluteFill>
  );
};

const FeaturesScene: React.FC = () => {
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <FadeSlide delay={0} distance={30} direction="down">
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 54,
            fontWeight: 800,
            color: '#f2f5fa',
            marginBottom: 64,
          }}
        >
          Why it's fast
        </div>
      </FadeSlide>
      <div style={{display: 'flex', gap: 48, alignItems: 'stretch'}}>
        <Card
          title="SVG-first"
          body="One vector asset becomes a typed React component — reused in every video."
          accent="#38bdf8"
          delay={8}
        />
        <Card
          title="Spring motion"
          body="Animation is pure math on frame numbers. Scrub, re-render, rescale — always identical."
          accent="#a78bfa"
          delay={16}
        />
        <Card
          title="Headless-ready"
          body="Renders on this 2-core VPS with software WebGL. No GPU, no browser babysitting."
          accent="#34d399"
          delay={24}
        />
      </div>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // Arrow draws itself over ~30 frames starting at frame 0
  const arrowProgress = spring({frame, fps, config: {damping: 18, stiffness: 90}});

  return (
    <AbsoluteFill>
      <FadeSlide delay={0} direction="down">
        <div
          style={{
            position: 'absolute',
            top: 180,
            width: '100%',
            textAlign: 'center',
            fontFamily: theme.fonts.sans,
            fontSize: 80,
            fontWeight: 800,
            color: '#f2f5fa',
          }}
        >
          Reuse. Remix. Render.
        </div>
      </FadeSlide>
      {/* Animated SVG: arrow draws itself with spring */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <ArrowCallout progress={arrowProgress} color="#fbbf24" style={{width: 320, height: 320}} />
      </AbsoluteFill>
      <Caption
        text="Made with reusable components"
        subtext="Remotion + SVG on a 2-core VPS"
        align="bottom"
      />
    </AbsoluteFill>
  );
};

const DemoVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Backdrop variant="gradient" />
      <Scene from={0} duration={90}>
        <IntroScene />
      </Scene>
      <Scene from={80} duration={110}>
        <FeaturesScene />
      </Scene>
      <Scene from={180} duration={120}>
        <OutroScene />
      </Scene>
    </AbsoluteFill>
  );
};

/** Register every video here. One <Composition> per finished video. */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Intro"
        component={DemoVideo}
        durationInFrames={300} // 10s at 30fps
        fps={FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={{}}
      />
      <Composition
        id="HowMLWorks"
        component={HowMLWorks}
        durationInFrames={450} // 15s at 30fps
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      <Composition
        id="WhyAgentsSmarter"
        component={WhyAgentsSmarter}
        durationInFrames={900} // 30s at 30fps
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      {/* animeStudio trial — dimensions read from the scene document */}
      <Composition id="ToonLab" component={ToonLab} {...toonCompositionMeta} />
      {/* "Can AI replace human work?" — flat characters + riso typography */}
      <Composition
        id="AiReplace"
        component={AiReplace}
        durationInFrames={1320} // 44s at 30fps
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      <Composition
        id="Ghosts"
        component={Ghosts}
        durationInFrames={915} // 30.5s at 30fps
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      <Composition
        id="AiMistake"
        component={AiMistake}
        durationInFrames={2700} // 90s at 30fps
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      <Composition
        id="VectorDb"
        component={VectorDb}
        durationInFrames={900} // 30s at 30fps
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      {/* "Kenapa kita takut gelap?" — kinetic, night print, Bahasa Indonesia */}
      <Composition
        id="TakutGelap"
        component={TakutGelap}
        durationInFrames={TakutGelapFrames} // derived from the generated timeline
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      {/* "Kenapa kucing punya 9 nyawa?" — kinetic poster, Bahasa Indonesia */}
      <Composition
        id="KucingNyawa"
        component={KucingNyawa}
        durationInFrames={KucingNyawaFrames} // derived from the generated timeline
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
