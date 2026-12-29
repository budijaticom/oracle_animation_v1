import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Sky} from '../../../backgrounds/Sky';
import {Camera, type CameraKey} from '../../../motion/Camera';

/** Every scene: background, then the camera-moved world, then fixed titles. */
export const Frame: React.FC<{
  colors: readonly [string, string];
  keys: CameraKey[];
  scanlines?: string;
  titles?: React.ReactNode;
  children: React.ReactNode;
}> = ({colors, keys, scanlines, titles, children}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Sky colors={colors} scanlines={scanlines} />
    <Camera keys={keys}>
      <svg width={1080} height={1920} style={{overflow: 'visible'}}>{children}</svg>
    </Camera>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>{titles}</svg>
  </AbsoluteFill>
);
