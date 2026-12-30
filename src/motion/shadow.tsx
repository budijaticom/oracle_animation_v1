import React from 'react';
import {fillFor, type ShadeMode} from '../styles/gradient';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Ground shadow for a moving object.
 *
 * Rule: the shadow belongs to the surface, never to the object. Render this
 * outside any rotating or bouncing group. It tracks x only, stays on
 * surfaceY, and gets smaller and lighter as the object lifts away.
 *
 * Pass objectBottomY as the lowest point of the object, for a ball that is
 * centreY + radius. radius is the object radius or half width.
 */
export const GroundShadow: React.FC<{
  x: number;
  surfaceY: number;
  objectBottomY: number;
  radius: number;
  maxHeight?: number;
  offsetX?: number;
  color?: string;
  shade?: ShadeMode;
}> = ({x, surfaceY, objectBottomY, radius, maxHeight = 360, offsetX = 8, color = '#000', shade = 'gradient'}) => {
  const height = Math.max(0, surfaceY - objectBottomY);
  const closeness = clamp01(1 - height / maxHeight);
  const rx = radius * (0.52 + closeness * 0.42);
  const ry = 7 + closeness * 8;
  const opacity = 0.04 + closeness * 0.15;
  return <ellipse cx={x + offsetX} cy={surfaceY} rx={rx} ry={ry} fill={fillFor(color, {mode: shade, strength: 'strong', kind: 'radial'})} opacity={opacity} />;
};
