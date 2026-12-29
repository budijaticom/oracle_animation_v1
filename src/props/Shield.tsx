import React from 'react';

/** Check-mark shield, about 340×410, origin at its centre. */
export const Shield: React.FC = () => (
  <g>
    <path d="M0 -200 L170 -135 Q165 110 0 210 Q-165 110 -170 -135 Z" fill="#2fd0a8" stroke="#fff" strokeWidth={18} strokeLinejoin="round" />
    <path d="M-70 0 L-20 55 L80 -55" fill="none" stroke="#fff" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
