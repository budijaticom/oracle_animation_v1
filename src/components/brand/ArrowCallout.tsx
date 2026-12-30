import React from 'react';
import {fillFor, GradientDefs} from '../../styles/gradient';

type ArrowCalloutProps = React.SVGProps<SVGSVGElement> & {
  color?: string;
  /** 0..1 draw-on progress (drive it with spring()). */
  progress?: number;
};

/**
 * Reusable SVG with an animated prop: stroke draw-on via `progress`.
 * `pathLength=1` makes the math trivial — dashoffset = 1 - progress.
 */
export const ArrowCallout: React.FC<ArrowCalloutProps> = ({
  color = '#fbbf24',
  progress = 1,
  ...props
}) => {
  const p = Math.max(0, Math.min(1, progress));
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M30 30 C 110 25, 165 70, 160 150"
        stroke={fillFor(color)}
        strokeWidth="7"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
      <path
        d="M128 132 L160 156 L168 116"
        stroke={fillFor(color)}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={Math.max(0, 1 - Math.max(0, (p - 0.75) / 0.25))}
      />
          <GradientDefs />
    </svg>
  );
};

export default ArrowCallout;
