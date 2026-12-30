/** Before and after proof for the gradient rule: flat on the left, gradient on the right. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DiningRoom, FLOOR} from '../backgrounds/places';
import {Toddler} from '../characters/KidsCast';
import {Person} from '../characters/Person';
import {StudentKid} from '../characters/StudentKid';
import {Cup, HighChair, Plate} from '../props/parenting';
import {cssGradient, fillFor, GradientDefs, SoftHighlight, textGradient} from '../styles/gradient';
import {theme} from '../theme';

const Label: React.FC<{x: number; y: number; children: string}> = ({x, y, children}) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontFamily={theme.fonts.sans}
    fontWeight={800}
    fontSize={34}
    fill={fillFor('#26180e')}
    stroke={fillFor('#fff')}
    strokeWidth={8}
    paintOrder="stroke"
  >
    {children}
  </text>
);

const SWATCHES: [string, string][] = [
  ['soft skin', '#f2bd91'],
  ['normal cloth', '#d9593f'],
  ['strong wall', '#3b7d84'],
  ['strong floor', '#b07a54'],
];

export const GradientSheet: React.FC = () => (
  <AbsoluteFill style={{background: cssGradient('#f5edda', 'strong')}}>
    <svg width={2000} height={2000}>
      <text x={1000} y={90} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={64} fill={fillFor('#26180e')}>
        Gradient for all: flat left, gradient right
      </text>

      <g transform="translate(300 580) scale(0.55)">
        <Person role="mother" pose="stand" mood="happy" shade="flat" />
      </g>
      <Label x={300} y={645}>Person flat</Label>
      <g transform="translate(720 580) scale(0.55)">
        <Person role="mother" pose="stand" mood="happy" />
      </g>
      <Label x={720} y={645}>Person gradient</Label>

      <g transform="translate(1180 580) scale(0.7)">
        <Toddler pose="push-plate" mood="sad" shade="flat" />
      </g>
      <Label x={1180} y={645}>Toddler flat</Label>
      <g transform="translate(1620 580) scale(0.7)">
        <Toddler pose="push-plate" mood="sad" />
      </g>
      <Label x={1620} y={645}>Toddler gradient</Label>

      <g transform="translate(300 835) scale(0.48)">
        <StudentKid body="full" mood="happy" shade="flat" />
      </g>
      <Label x={300} y={1180}>StudentKid flat</Label>
      <g transform="translate(720 835) scale(0.48)">
        <StudentKid body="full" mood="happy" />
      </g>
      <Label x={720} y={1180}>StudentKid gradient</Label>

      <g transform="translate(1080 860) scale(0.62)">
        <Plate shade="flat" />
      </g>
      <g transform="translate(1080 1020) scale(0.5)">
        <Cup shade="flat" />
      </g>
      <Label x={1080} y={1180}>Props flat</Label>
      <g transform="translate(1420 860) scale(0.62)">
        <Plate />
      </g>
      <g transform="translate(1420 1020) scale(0.5)">
        <Cup />
      </g>
      <Label x={1420} y={1180}>Props gradient</Label>
      <g transform="translate(1780 1080) scale(0.42)">
        <HighChair />
      </g>
      <Label x={1780} y={1150}>HighChair</Label>

      {SWATCHES.map(([name, color], i) => (
        <g key={name} transform={`translate(${220 + i * 300} 1360)`}>
          <rect x={-120} y={-80} width={240} height={160} rx={28} fill={fillFor(color, {strength: i === 0 ? 'soft' : i === 1 ? 'normal' : 'strong'})} stroke={fillFor('#2a1a12')} strokeWidth={8} />
          <Label x={0} y={140}>{name}</Label>
        </g>
      ))}
      <g transform="translate(1620 1360)">
        <circle r={88} fill={fillFor('#d94a2b', {kind: 'radial', strength: 'strong'})} stroke={fillFor('#2a1a12')} strokeWidth={8} />
        <SoftHighlight cx={-30} cy={-36} rx={44} ry={26} opacity={0.5} />
        <Label x={0} y={140}>radial ball</Label>
      </g>

      <g transform="translate(70 1540) scale(0.18)">
        <DiningRoom shade="flat" />
        <g transform={`translate(540 ${FLOOR}) scale(1.2)`}>
          <Toddler pose="sit-highchair" mood="cry" shade="flat" />
        </g>
      </g>
      <Label x={170} y={1940}>Room flat</Label>
      <g transform="translate(1740 1540) scale(0.18)">
        <DiningRoom />
        <g transform={`translate(540 ${FLOOR}) scale(1.2)`}>
          <Toddler pose="sit-highchair" mood="cry" />
        </g>
      </g>
      <Label x={1840} y={1940}>Room gradient</Label>
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 640,
        top: 1620,
        padding: '14px 36px',
        borderRadius: 24,
        background: cssGradient('#f7f1e3', 'strong'),
        fontFamily: theme.fonts.sans,
        fontWeight: 900,
        fontSize: 44,
        textTransform: 'uppercase',
      }}
    >
      <span style={textGradient('#26180e')}>Anak </span>
      <span style={textGradient('#d94a2b', 'normal')}>tutup mulut</span>
      <span style={textGradient('#26180e')}> lagi?</span>
    </div>
    <GradientDefs />
  </AbsoluteFill>
);
