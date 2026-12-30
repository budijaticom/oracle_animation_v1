import React from 'react';
import {fillFor, type ShadeMode} from '../styles/gradient';

/** Check-mark shield, about 340×410, origin at its centre. */
export const Shield: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <g>
    <path d="M0 -200 L170 -135 Q165 110 0 210 Q-165 110 -170 -135 Z" fill={fillFor('#2fd0a8', {mode: shade})} stroke={fillFor('#fff', {mode: shade})} strokeWidth={18} strokeLinejoin="round" />
    <path d="M-70 0 L-20 55 L80 -55" fill="none" stroke={fillFor('#fff', {mode: shade})} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
