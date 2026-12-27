import * as React from "react";
import type { SVGProps } from "react";
const SvgTarget = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 160 160"
    {...props}
  >
    <g stroke="currentColor" strokeLinecap="round" strokeWidth={7}>
      <circle cx={80} cy={80} r={56} opacity={0.3} />
      <circle cx={80} cy={80} r={34} opacity={0.6} />
      <circle cx={80} cy={80} r={14} />
    </g>
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={7}
      d="m80 80 52-52"
    />
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={7}
      d="m132 28-19 2m19-2-2 19"
    />
  </svg>
);
export default SvgTarget;
