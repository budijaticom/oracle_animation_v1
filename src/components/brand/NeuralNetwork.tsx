import * as React from "react";
import type { SVGProps } from "react";
import {fillFor, GradientDefs, type ShadeMode} from "../../styles/gradient";
const SvgNeuralNetwork = ({color = '#d94a2b', shade = 'gradient', ...props}: SVGProps<SVGSVGElement> & {color?: string; shade?: ShadeMode}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 240 240"
    {...props}
  >
    <g
      stroke={fillFor(color, {mode: shade})}
      strokeLinecap="round"
      strokeWidth={3}
      opacity={0.32}
    >
      <path d="m40 70 80-22M40 70l80 26M40 70l80 74M40 70l80 122M40 120l80-72M40 120l80-24M40 120l80 24M40 120l80 72M40 170l80-122M40 170l80-74M40 170l80-26M40 170l80 22M120 48l80 42M120 48l80 102M120 96l80-6M120 96l80 54M120 144l80-54M120 144l80 6M120 192l80-102M120 192l80-42" />
    </g>
    <g fill={fillFor(color, {mode: shade})}>
      <circle cx={40} cy={70} r={13} opacity={0.55} />
      <circle cx={40} cy={120} r={13} opacity={0.55} />
      <circle cx={40} cy={170} r={13} opacity={0.55} />
      <circle cx={120} cy={48} r={13} opacity={0.85} />
      <circle cx={120} cy={96} r={13} opacity={0.85} />
      <circle cx={120} cy={144} r={13} opacity={0.85} />
      <circle cx={120} cy={192} r={13} opacity={0.85} />
      <circle cx={200} cy={90} r={15} />
      <circle cx={200} cy={150} r={15} />
    </g>
      <GradientDefs />
  </svg>
);
export default SvgNeuralNetwork;
