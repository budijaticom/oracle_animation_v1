import type {CameraKey} from './Camera';

const centre = {x: 540, y: 960};

/** Start wide, then push in on one point as it is named. */
export const pushIn = (at: number, x: number, y: number, zoom = 1.6, seconds = 0.8): CameraKey[] => [
  {t: at, ...centre},
  {t: at + seconds, x, y, zoom},
];

/** Start close on a detail, then reveal the whole picture. */
export const pullOut = (at: number, x: number, y: number, zoom = 1.8, seconds = 0.9): CameraKey[] => [
  {t: at, x, y, zoom},
  {t: at + seconds, ...centre},
];

/** Keep something that travels from `from` to `to` in the middle of the screen. */
export const follow = (at: number, until: number, from: [number, number], to: [number, number], zoom = 1.3): CameraKey[] => [
  {t: at, x: from[0], y: from[1], zoom},
  {t: until, x: to[0], y: to[1], zoom},
];

/** Pan with a moving subject while holding a close-up zoom. Alias of follow with motion-plan naming. */
export const panFollow = (
  at: number,
  until: number,
  from: [number, number],
  to: [number, number],
  zoom = 1.3,
): CameraKey[] => follow(at, until, from, to, zoom);

/** Quick punch toward a payoff, impact, or reveal, then settle slightly wider. */
export const zoomPunch = (
  at: number,
  x: number,
  y: number,
  zoom = 1.75,
  seconds = 0.45,
): CameraKey[] => [
  {t: at, ...centre},
  {t: at + seconds * 0.55, x, y, zoom},
  {t: at + seconds, x, y, zoom: Math.max(1.15, zoom - 0.18)},
];

/** Start on the detail, then pull back to reveal the whole scene. */
export const pullBackReveal = (
  at: number,
  x: number,
  y: number,
  zoom = 1.8,
  seconds = 1.1,
): CameraKey[] => pullOut(at, x, y, zoom, seconds);

export type RackFocus = {
  /** Blur for ParallaxBackground, in px. */
  backgroundBlur: number;
  /** Amount for BlurredForeground, 0 to 1. */
  foregroundAmount: number;
  /** Opacity for FocusSpotlight and FocusRing. */
  focusOpacity: number;
};

/**
 * Focus values for a close-up beat. amount is 0 for a wide shot and 1 for
 * a full close-up. Drive amount with prog() so focus changes over time.
 */
export const rackFocus = (amount: number): RackFocus => {
  const q = Math.max(0, Math.min(1, amount));
  return {
    backgroundBlur: q * 5,
    foregroundAmount: q,
    focusOpacity: 0.25 + q * 0.75,
  };
};
