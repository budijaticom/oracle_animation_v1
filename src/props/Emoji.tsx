/** Third-party emoji art, gradient shaded. Add icons in src/assets/vendor/emoji.json, then `npm run emoji`. */
import React, {useId} from 'react';
import {fillFor, ShadeMode} from '../styles/gradient';
import {EMOJI} from './emoji-data';

export type EmojiId = keyof typeof EMOJI;

// Namespace the icon's own ids so two copies on one frame cannot collide.
const scopeIds = (body: string, scope: string) =>
  body
    .replace(/\bid="([^"]+)"/g, `id="${scope}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${scope}$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${scope}$1"`);

// Gradient every literal color. Masks keep their colors (they encode alpha),
// and <line> keeps a solid stroke (a gradient cannot paint a zero-width box).
const shadeBody = (body: string, mode: ShadeMode) =>
  body
    .split(/(<mask[\s\S]*?<\/mask>|<line\b[^>]*>)/)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(/\b(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, (_, attr, color) => `${attr}="${fillFor(color, {mode})}"`),
    )
    .join('');

/** `x`/`y` is the centre of the icon and `size` its width and height. */
export const Emoji: React.FC<{id: EmojiId; x?: number; y?: number; size?: number; shade?: ShadeMode}> = ({
  id,
  x = 0,
  y = 0,
  size = 200,
  shade = 'gradient',
}) => {
  const scope = `em${useId().replace(/[^a-zA-Z0-9]/g, '')}-`;
  const {viewBox, body} = EMOJI[id];
  return (
    <svg
      x={x - size / 2}
      y={y - size / 2}
      width={size}
      height={size}
      viewBox={viewBox}
      dangerouslySetInnerHTML={{__html: shadeBody(scopeIds(body, scope), shade)}}
    />
  );
};
