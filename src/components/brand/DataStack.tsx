import * as React from "react";
import type { SVGProps } from "react";
import {fillFor, GradientDefs, type ShadeMode} from "../../styles/gradient";
const SvgDataStack = ({color = '#d94a2b', shade = 'gradient', ...props}: SVGProps<SVGSVGElement> & {color?: string; shade?: ShadeMode}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 160 160"
    {...props}
  >
    <g
      stroke={fillFor(color, {mode: shade})}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={6}
    >
      <ellipse cx={80} cy={40} rx={48} ry={20} />
      <path d="M32 40v36c0 11 21.5 20 48 20s48-9 48-20V40" />
      <path d="M32 80v36c0 11 21.5 20 48 20s48-9 48-20V80" />
    </g>
    <g fill={fillFor(color, {mode: shade})}>
      <circle cx={58} cy={78} r={5} />
      <circle cx={80} cy={86} r={5} opacity={0.7} />
      <circle cx={102} cy={78} r={5} opacity={0.4} />
      <circle cx={58} cy={118} r={5} opacity={0.4} />
      <circle cx={80} cy={126} r={5} opacity={0.7} />
      <circle cx={102} cy={118} r={5} />
    </g>
      <GradientDefs />
  </svg>
);
export default SvgDataStack;
