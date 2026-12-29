import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

/** Composition time in seconds. Scenes read this so they keep moving during transitions. */
export const useT = () => useCurrentFrame() / useVideoConfig().fps;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0 to 1 between two times, eased in and out. */
export const prog = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

/** 0 to 1 with a small overshoot: the pop-in scale. */
export const pop = (t: number, at: number, seconds = 0.45) =>
  interpolate(t, [at, at + seconds], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.9))});

/** 0 to 1, fast then settling: for things flying in. */
export const slide = (t: number, at: number, seconds = 0.45) =>
  interpolate(t, [at, at + seconds], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

/** Stable pseudo-random number per index (never Math.random in a render). */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
