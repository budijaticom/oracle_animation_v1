import {interpolate, useCurrentFrame} from 'remotion';
import {useEnter} from '../../lib/anim';
import type {CSSProperties, ReactNode} from 'react';

type SVGFrameProps = {
  /** Rendered box size in px (square). SVG inside scales to fit. */
  size?: number;
  /** Frame to pop in at. Omit to render statically. */
  delay?: number;
  /** Gentle vertical bob once settled. */
  float?: boolean;
  children: ReactNode;
  style?: CSSProperties;
};

/**
 * Sizes and animates any SVG (or React node) as a reusable motion element.
 * Pop-in scale + optional float loop. Reuse the same SVG across videos,
 * changing only size / delay / float.
 */
export const SVGFrame: React.FC<SVGFrameProps> = ({
  size = 240,
  delay,
  float = false,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const animated = delay !== undefined;

  let scale = 1;
  if (animated) {
    const p = useEnter(delay, {
      damping: 12,
      stiffness: 160,
      mass: 0.7,
      overshootClamping: true,
    });
    scale = interpolate(p, [0, 1], [0.55, 1]);
  }

  const bob = float && animated ? Math.sin((frame - (delay ?? 0)) / 16) * 6 : 0;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translateY(${bob}px) scale(${scale})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
