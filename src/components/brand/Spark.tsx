import * as React from "react";
import type { SVGProps } from "react";
const SvgSpark = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 200 200"
    {...props}
  >
    <path
      fill="currentColor"
      d="M100 22c8 46 32 70 78 78-46 8-70 32-78 78-8-46-32-70-78-78 46-8 70-32 78-78"
    />
    <circle cx={158} cy={42} r={12} fill="currentColor" opacity={0.55} />
    <circle cx={38} cy={156} r={8} fill="currentColor" opacity={0.4} />
  </svg>
);
export default SvgSpark;
