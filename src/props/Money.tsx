import React from 'react';
import {theme} from '../theme';

/** One banknote, 140×76, origin at its centre. */
export const Money: React.FC = () => (
  <g>
    <rect x={-70} y={-38} width={140} height={76} rx={10} fill="#5fd38d" stroke="#1f7a4a" strokeWidth={6} />
    <circle r={23} fill="#c9f5d9" />
    <text textAnchor="middle" dominantBaseline="central" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill="#1f7a4a">Rp</text>
  </g>
);
