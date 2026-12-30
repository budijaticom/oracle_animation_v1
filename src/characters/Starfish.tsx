import React from 'react';
import {theme} from '../theme';
import {darken, fillFor, type ShadeMode} from '../styles/gradient';

/**
 * A flat, friendly 2D sea star (starfish), centre at (0,0), radius `r` px.
 *
 * Reusable brand asset: stroke style, palette and "eyes" read clearly at
 * 9:16 phone size. Used by BintangLaut (video about starfish edibility).
 * Props mirror TabbyCat's personality knobs (blink / worried) so the same
 * authoring pattern works for a marine cast.
 */
export const STAR = {
  ink: '#2a1a12',
  cream: '#fff4de',
  gold: '#ffd23f',
};

type StarfishProps = {
  /** Arm radius in px. Default 200. */
  r?: number;
  /** Outer fill. Default coral. */
  fill?: string;
  /** Darker shade for the arm spines / centre. Defaults to a darker shade of `fill`, same hue. */
  shade?: string;
  /** Draw the body as an outline only (no fill). */
  outline?: boolean;
  /** Soft blink lines instead of eyes. */
  blink?: boolean;
  /** Worried expression (downturned mouth). */
  worried?: boolean;
  /** If set, draw this text centred instead of the face. */
  label?: string;
  /** Gradient shading by default; 'flat' restores solid colour. Named shading because shade is the spine colour. */
  shading?: ShadeMode;
};

const Starfish: React.FC<StarfishProps> = ({
  r = 200,
  fill = '#ff5d5d',
  shade,
  outline,
  blink,
  worried,
  label,
  shading = 'gradient',
}) => {
  const pts = (radius: number) =>
    Array.from({length: 10}, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? radius : radius * 0.46;
      return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
    }).join(' ');
  const ink = outline ? STAR.ink : (shade ?? darken(fill, 'soft'));
  return (
    <g>
      <polygon points={pts(r)} fill={fillFor(outline ? 'none' : fill, {mode: shading})} stroke={fillFor(ink, {mode: shading})} strokeWidth={10} strokeLinejoin="round" />
      {Array.from({length: 5}).map((_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        return (
          <g key={i}>
            {[0.35, 0.55, 0.75].map((f, k) => (
              <circle key={k} cx={Math.cos(a) * r * f} cy={Math.sin(a) * r * f} r={8} fill={fillFor(shade, {mode: shading})} opacity={0.75} />
            ))}
          </g>
        );
      })}
      <circle r={r * 0.34} fill={fillFor(shade, {mode: shading})} opacity={0.5} />
      {label ? (
        <text x={0} y={r * 0.14} textAnchor="middle" fontFamily={theme.fonts.sans} fontWeight={900} fontSize={r * 0.34} fill={fillFor(STAR.cream, {mode: shading})}>
          {label}
        </text>
      ) : (
        <g>
          {[-1, 1].map((s) =>
            blink ? (
              <path key={s} d={`M${s * r * 0.03} ${-r * 0.05} q${s * r * 0.1} ${r * 0.06} ${s * r * 0.2} 0`} fill="none" stroke={fillFor(STAR.ink, {mode: shading})} strokeWidth={9} strokeLinecap="round" />
            ) : (
              <g key={s} transform={`translate(${s * r * 0.13} ${-r * 0.04})`}>
                <ellipse rx={r * 0.07} ry={worried ? r * 0.085 : r * 0.07} fill={fillFor('#fff', {mode: shading})} stroke={fillFor(STAR.ink, {mode: shading})} strokeWidth={7} />
                <circle cy={r * 0.02} r={r * 0.03} fill={fillFor(STAR.ink, {mode: shading})} />
              </g>
            ),
          )}
          <path
            d={worried ? `M${-r * 0.09} ${r * 0.14} q${r * 0.09} ${-r * 0.07} ${r * 0.18} 0` : `M${-r * 0.09} ${r * 0.12} q${r * 0.09} ${r * 0.07} ${r * 0.18} 0`}
            fill="none" stroke={fillFor(STAR.ink, {mode: shading})} strokeWidth={9} strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};

export default Starfish;
