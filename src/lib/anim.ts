import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SpringConfig} from 'remotion';

export const SPRING_DEFAULT: SpringConfig = {
  damping: 14,
  stiffness: 120,
  mass: 0.8,
  overshootClamping: true,
};

/**
 * A spring that starts at frame `delay`. Returns 0 before it, 1 after it settles.
 * Compose these to build any enter/exit motion without timelines.
 */
export const useEnter = (
  delay = 0,
  config: SpringConfig = SPRING_DEFAULT,
): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config});
};
