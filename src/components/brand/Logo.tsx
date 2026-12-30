import React, {useId} from 'react';
import {fillFor, GradientDefs} from '../../styles/gradient';

type LogoProps = React.SVGProps<SVGSVGElement> & {
  color?: string;
  secondary?: string;
};

/**
 * Sample brand SVG written as a typed React component (what `npm run svg`
 * outputs for you). `color` / `secondary` are props so one file drives
 * every colorway across every video.
 */
export const Logo: React.FC<LogoProps> = ({
  color = '#38bdf8',
  secondary = '#a78bfa',
  style,
  ...props
}) => {
  const id = useId();
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      style={{filter: 'drop-shadow(0 18px 36px rgba(56,189,248,0.35))', ...style}}
      {...props}
    >
      <defs>
        <linearGradient id={id} x1="8" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse">
          <stop stopColor={color} />
          <stop offset="1" stopColor={secondary} />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="104" height="104" rx="30" fill={`url(#${id})`} />
      <rect x="8" y="8" width="104" height="104" rx="30" stroke={fillFor('rgba(255,255,255,0.22)')} strokeWidth="2" />
      <path d="M52 38 L86 60 L52 82 Z" fill={fillFor('#0a0f1e')} stroke={fillFor('#0a0f1e')} strokeWidth="6" strokeLinejoin="round" />
      <circle cx="40" cy="60" r="7" fill={fillFor('#0a0f1e')} opacity="0.5" />
          <GradientDefs />
    </svg>
  );
};

export default Logo;
