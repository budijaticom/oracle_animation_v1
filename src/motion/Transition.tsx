import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type TransitionKind = 'zoom' | 'whip-left' | 'whip-up' | 'iris' | 'swipe-down' | 'glitch';

type Props = {
  /** Cut point in seconds. The move is centred on it. */
  at: number;
  kind: TransitionKind;
  seconds?: number;
  /** Both scenes need an opaque background. */
  from: React.ReactNode;
  to: React.ReactNode;
};

export const Transition: React.FC<Props> = ({at, kind, seconds = 0.5, from, to}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const p = interpolate(frame / fps, [at - seconds / 2, at + seconds / 2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (p <= 0) return <AbsoluteFill>{from}</AbsoluteFill>;
  if (p >= 1) return <AbsoluteFill>{to}</AbsoluteFill>;

  const e = Easing.inOut(Easing.cubic)(p);
  let out: React.CSSProperties = {};
  let into: React.CSSProperties = {};

  if (kind === 'zoom') {
    out = {transform: `scale(${1 + 1.6 * e})`};
    // The incoming scene starts ABOVE 1: below 1 its edges show as a hard box.
    into = {transform: `scale(${1.45 - 0.45 * e})`, opacity: e};
  } else if (kind === 'whip-left') {
    out = {transform: `translateX(${-width * e}px)`};
    into = {transform: `translateX(${width * (1 - e)}px)`};
  } else if (kind === 'whip-up') {
    out = {transform: `translateY(${-height * e}px)`};
    into = {transform: `translateY(${height * (1 - e)}px)`};
  } else if (kind === 'swipe-down') {
    // The new scene drops over the old one.
    into = {transform: `translateY(${-height * (1 - e)}px)`};
  } else if (kind === 'glitch') {
    // Sideways jumps, strongest at the middle, with a hard swap there.
    const jump = Math.sin(frame * 12.9) * 90 * Math.sin(p * Math.PI);
    out = {transform: `translateX(${jump}px)`, opacity: p < 0.5 ? 1 : 0};
    into = {transform: `translateX(${-jump}px)`, opacity: p < 0.5 ? 0 : 1};
  } else {
    into = {clipPath: `circle(${(e * Math.hypot(width, height)) / 2}px at 50% 50%)`};
  }

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={out}>{from}</AbsoluteFill>
      <AbsoluteFill style={into}>{to}</AbsoluteFill>
    </AbsoluteFill>
  );
};
