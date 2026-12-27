import {interpolate} from 'remotion';
import type {CSSProperties, ReactNode} from 'react';
import {useEnter} from '../../lib/anim';

type FadeSlideProps = {
  children: ReactNode;
  /** Frame to start sliding in (default 0). */
  delay?: number;
  /** Slide distance in px (default 48). */
  distance?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  style?: CSSProperties;
};

/**
 * The workhorse motion: spring-in from a direction + fade.
 * Wrap any block of content in it.
 */
export const FadeSlide: React.FC<FadeSlideProps> = ({
  children,
  delay = 0,
  distance = 48,
  direction = 'up',
  style,
}) => {
  const p = useEnter(delay, {
    damping: 16,
    stiffness: 130,
    mass: 0.7,
    overshootClamping: true,
  });
  const offset = interpolate(p, [0, 1], [distance, 0]);
  const offsetAxis = direction === 'up' || direction === 'down' ? 'Y' : 'X';
  const sign = direction === 'up' || direction === 'right' ? -1 : 1;

  return (
    <div
      style={{
        opacity: p,
        transform: `translate${offsetAxis}(${sign * offset}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
