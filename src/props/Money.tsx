import React from 'react';
import {theme} from '../theme';
import {fillFor, type ShadeMode} from '../styles/gradient';

/** One banknote, 140×76, origin at its centre. */
export const Money: React.FC<{shade?: ShadeMode}> = ({shade = 'gradient'}) => (
  <g>
    <rect x={-70} y={-38} width={140} height={76} rx={10} fill={fillFor('#5fd38d', {mode: shade})} stroke={fillFor('#1f7a4a', {mode: shade})} strokeWidth={6} />
    <circle r={23} fill={fillFor('#c9f5d9', {mode: shade})} />
    <text textAnchor="middle" dominantBaseline="central" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={26} fill={fillFor('#1f7a4a', {mode: shade})}>Rp</text>
  </g>
);
