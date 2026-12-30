/** Sample scene proving the kids cast works together in a parenting setup. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DiningRoom, FLOOR} from '../backgrounds/places';
import {Baby, Preschool, Toddler} from '../characters/KidsCast';
import {Person} from '../characters/Person';
import {theme} from '../theme';
import {fillFor, cssGradient, GradientDefs} from '../styles/gradient';

const Label: React.FC<{x: number; y: number; children: string}> = ({x, y, children}) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontFamily={theme.fonts.sans}
    fontWeight={800}
    fontSize={29}
    fill={fillFor('#26180e')}
    stroke={fillFor('#fff')}
    strokeWidth={8}
    paintOrder="stroke"
  >
    {children}
  </text>
);

export const KidsCastSample: React.FC = () => (
  <AbsoluteFill style={{background: cssGradient('#f7e3c3', 'strong')}}>
    <svg width={1080} height={1920}>
      <DiningRoom />
      <text x={540} y={150} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={58} fill={fillFor('#26180e')}>
        Kids cast sample
      </text>
      <text x={540} y={205} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={700} fontSize={30} fill={fillFor('#6b5546')}>
        Baby held, toddler refuses, preschool points
      </text>

      {/* Mother stands on the room floor. Baby is held at chest height. */}
      <g transform={`translate(215 ${FLOOR}) scale(0.94)`}>
        <Person role="mother" pose="stand" mood="curious" t={0.4} />
      </g>
      <g transform="translate(365 1045) scale(0.62)">
        <Baby pose="held" mood="happy" pacifier t={0.4} />
      </g>
      <Label x={265} y={1458}>Baby held</Label>

      {/* Toddler includes the high chair and pushes the plate away. */}
      <g transform={`translate(620 ${FLOOR}) scale(0.84)`}>
        <Toddler pose="push-plate" mood="sad" t={0.4} bottom="#e56b9f" />
      </g>
      <Label x={620} y={1458}>Toddler push plate</Label>

      {/* Preschool child reacts and points at the plate. */}
      <g transform={`translate(925 ${FLOOR}) scale(0.68)`}>
        <Preschool pose="point" mood="surprised" facing={-1} t={0.4} bottom="#3b5b8c" shoe="#e56b9f" />
      </g>
      <Label x={905} y={1458}>Preschool point</Label>

      <g transform="translate(205 1810) scale(0.46)">
        <Baby pose="highchair" mood="laugh" outfit="#f4a7b9" t={0.4} />
      </g>
      <Label x={205} y={1878}>Baby highchair</Label>
      <g transform="translate(540 1810) scale(0.48)">
        <Toddler pose="sit-highchair" mood="cry" hair="boy" outfit="#8fc3e8" t={0.4} />
      </g>
      <Label x={540} y={1878}>Toddler highchair</Label>
      <g transform="translate(865 1810) scale(0.46)">
        <Preschool pose="stand" hold="book" mood="happy" hair="girl" outfit="#f4a7b9" t={0.4} />
      </g>
      <Label x={865} y={1878}>Preschool book</Label>
    </svg>
    <GradientDefs />
  </AbsoluteFill>
);
