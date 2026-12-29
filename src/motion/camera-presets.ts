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
