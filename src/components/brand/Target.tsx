import * as React from "react";
import type { SVGProps } from "react";
import {fillFor, GradientDefs, type ShadeMode} from "../../styles/gradient";
const SvgTarget = ({color = '#d94a2b', shade = 'gradient', ...props}: SVGProps<SVGSVGElement> & {color?: string; shade?: ShadeMode}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 160 160"
    {...props}
  >
    <g stroke={fillFor(color, {mode: shade})} strokeLinecap="round" strokeWidth={7}>
      <circle cx={80} cy={80} r={56} opacity={0.3} />
      <circle cx={80} cy={80} r={34} opacity={0.6} />
      <circle cx={80} cy={80} r={14} />
    </g>
    <path
      stroke={fillFor(color, {mode: shade})}
      strokeLinecap="round"
      strokeWidth={7}
      d="m80 80 52-52"
    />
    <path
      stroke={fillFor(color, {mode: shade})}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={7}
      d="m132 28-19 2m19-2-2 19"
    />
      <GradientDefs />
  </svg>
);
export default SvgTarget;
