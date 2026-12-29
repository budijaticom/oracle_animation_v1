import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type CameraKey = {
  /** Time in seconds (composition time). */
  t: number;
  /** Point of the scene, in px, that sits at the centre of the screen. */
  x: number;
  y: number;
  zoom?: number;
  /** Degrees. Keep within about ±4 so text stays readable. */
  rotate?: number;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const cameraAt = (keys: CameraKey[], t: number): Required<CameraKey> => {
  const full = keys.map((k) => ({zoom: 1, rotate: 0, ...k}));
  const next = full.findIndex((k) => k.t >= t);
  if (next === 0) return full[0];
  if (next === -1) return full[full.length - 1];
  const a = full[next - 1];
  const b = full[next];
  const p = interpolate(t, [a.t, b.t], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const mix = (from: number, to: number) => from + (to - from) * p;
  return {t, x: mix(a.x, b.x), y: mix(a.y, b.y), zoom: mix(a.zoom, b.zoom), rotate: mix(a.rotate, b.rotate)};
};

/**
 * Keyframed 2D camera over its children. Lay the children out in normal
 * composition pixels (they may extend past the frame, for pans). Keep
 * backgrounds and captions OUTSIDE the camera so they never move or crop.
 * Two keys with the same values = a hold.
 */
export const Camera: React.FC<{keys: CameraKey[]; children: React.ReactNode}> = ({keys, children}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const c = cameraAt(keys, frame / fps);
  return (
    <AbsoluteFill
      style={{
        transformOrigin: '0 0',
        transform: `translate(${width / 2}px, ${height / 2}px) rotate(${c.rotate}deg) scale(${c.zoom}) translate(${-c.x}px, ${-c.y}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
