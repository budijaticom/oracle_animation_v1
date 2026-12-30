import {interpolate, AbsoluteFill, useCurrentFrame} from 'remotion';
import type {ReactNode} from 'react';
import {useEnter} from '../../lib/anim';
import {GradientDefs} from '../../styles/gradient';

type SceneProps = {
  /** Frame this scene starts at. */
  from: number;
  /** How many frames this scene runs. */
  duration: number;
  children: ReactNode;
  /** Frames of fade-in at the start (default 12). */
  fadeIn?: number;
  /** Frames of fade-out at the end (default 12). */
  fadeOut?: number;
};

/**
 * A timing wrapper. Renders its children only while its window is active,
 * with a soft opacity/scale crossfade against adjacent scenes.
 * Keep consecutive `from + duration` overlapping slightly for crossfades.
 */
export const Scene: React.FC<SceneProps> = ({
  from,
  duration,
  children,
  fadeIn = 12,
  fadeOut = 12,
}) => {
  const frame = useCurrentFrame();
  const local = frame - from;
  if (local < 0 || local >= duration) {
    return null;
  }

  const opacity = interpolate(
    local,
    [0, fadeIn, Math.max(fadeIn + 1, duration - fadeOut), duration],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{opacity}}>
      {children}
      <GradientDefs />
    </AbsoluteFill>
  );
};
