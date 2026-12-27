import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ToonComposition, toonMetadata} from '@anime-studio/remotion';
import type {SceneAssets, SceneDoc} from '@anime-studio/core';
import sceneJson from '../toon/lab.scene.json';
import novaJson from '../toon/nova.toon.json';

/**
 * animeStudio trial: a kit character (Nova) acting out a 10s vertical beat in a
 * generated set. The scene document is authored in `scripts/toon/build.mts`
 * and validated with `npx toon validate src/toon/lab.scene.json`.
 */
export const toonScene = sceneJson as unknown as SceneDoc;
export const toonAssets: SceneAssets = {
  characters: {nova: novaJson as unknown as SceneAssets['characters'][string]},
};

/** Dimensions/duration straight from the scene document. */
export const toonCompositionMeta = toonMetadata(toonScene);

export const ToonLab: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#f2e7d0'}}>
      <ToonComposition scene={toonScene} assets={toonAssets} />
    </AbsoluteFill>
  );
};
