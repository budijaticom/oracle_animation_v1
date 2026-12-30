import * as React from "react";
import type { SVGProps } from "react";
import {fillFor, GradientDefs, type ShadeMode} from "../../styles/gradient";
const SvgSpark = ({color = '#d94a2b', shade = 'gradient', ...props}: SVGProps<SVGSVGElement> & {color?: string; shade?: ShadeMode}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 200 200"
    {...props}
  >
    <path
      fill={fillFor(color, {mode: shade})}
      d="M100 22c8 46 32 70 78 78-46 8-70 32-78 78-8-46-32-70-78-78 46-8 70-32 78-78"
    />
    <circle cx={158} cy={42} r={12} fill={fillFor(color, {mode: shade})} opacity={0.55} />
    <circle cx={38} cy={156} r={8} fill={fillFor(color, {mode: shade})} opacity={0.4} />
      <GradientDefs />
  </svg>
);
export default SvgSpark;
