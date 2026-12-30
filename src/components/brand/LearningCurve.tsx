import React, {useId} from 'react';
import {fillFor, GradientDefs} from '../../styles/gradient';

type LearningCurveProps = React.SVGProps<SVGSVGElement> & {
  color?: string;
  /** 0..1 draw-on progress. Drive it with interpolate()/spring(). */
  progress?: number;
};

/**
 * Reusable animated "results improving" line chart.
 * The curve draws on and the area reveals from left to right as `progress`
 * goes 0 -> 1. Works for any training/learning curve visual.
 */
export const LearningCurve: React.FC<LearningCurveProps> = ({
  color = '#34d399',
  progress = 1,
  style,
  ...props
}) => {
  const p = Math.max(0, Math.min(1, progress));
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const line =
    'M40 320 C 140 318 200 292 280 244 C 360 196 420 132 520 104 C 560 93 590 86 610 80';

  return (
    <svg
      viewBox="0 0 660 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{width: '100%', height: 'auto', display: 'block', ...style}}
      {...props}
    >
      <defs>
        <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <rect x="0" y="0" width={660 * p} height="380" />
        </clipPath>
      </defs>

      {/* grid */}
      {[90, 160, 230, 300].map((y) => (
        <line
          key={y}
          x1="40"
          y1={y}
          x2="620"
          y2={y}
          stroke={fillFor('rgba(255,255,255,0.08)')}
          strokeWidth="2"
        />
      ))}
      <line x1="40" y1="40" x2="40" y2="330" stroke={fillFor('rgba(255,255,255,0.14)')} strokeWidth="2" />
      <line x1="40" y1="330" x2="630" y2="330" stroke={fillFor('rgba(255,255,255,0.14)')} strokeWidth="2" />

      {/* area under the curve */}
      <g clipPath={`url(#clip-${id})`}>
        <path d={`${line} L610 330 L40 330 Z`} fill={`url(#fill-${id})`} />
      </g>

      {/* animated stroke */}
      <path
        d={line}
        stroke={fillFor(color)}
        strokeWidth="8"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
      <circle cx="610" cy="80" r={12 * p} fill={fillFor(color)} />
          <GradientDefs />
    </svg>
  );
};

export default LearningCurve;
