/**
 * Gradient shading for every visual colour area.
 *
 * Rule: no new solid fills. Characters, props, places, backgrounds, panels,
 * shapes, caption backgrounds and highlights, titles, text and icons all use
 * a same-hue gradient derived from their base colour, so the notebook
 * outlines stay but flat areas gain soft light and depth. Skin and hair use
 * `soft`, clothes and props use `normal`, walls, floors and panels use
 * `strong`.
 *
 * How it works in SVG: `fillFor(colour)` returns a paint-server reference
 * with the solid colour as fallback, for example `url(#gr-abc123) #d9593f`.
 * The gradient definition is registered under a deterministic id derived
 * from the colour, strength and kind, so the same colour always maps to the
 * same id and duplicate definitions are identical. Render `<GradientDefs />`
 * as the LAST element of a composition, scene or sheet so every colour used
 * above it is registered before the definitions render. If it is forgotten,
 * shapes fall back to their solid base colour instead of disappearing.
 *
 * `shade="flat"` on the main characters, places and props opts back into
 * solid colour for one instance. Existing colour props keep working: pass
 * the same hex and the gradient is derived from it.
 *
 * Technical exceptions, and only these: `none`, `transparent`, opacity
 * overlays and shadows, hairline borders and dashed check overlays where a
 * gradient would be unreadable, and raw `currentColor` source icons in
 * `src/assets/` (their React versions in `src/components/brand/` do use
 * gradients). Everything else goes through this file.
 */
import React, {useId} from 'react';

export type ShadeMode = 'gradient' | 'flat';
export type ShadeStrength = 'soft' | 'normal' | 'strong';
export type ShadeKind = 'linear' | 'radial';

export type ShadeOptions = {
  strength?: ShadeStrength;
  kind?: ShadeKind;
  mode?: ShadeMode;
};

type Rgba = {r: number; g: number; b: number; a: number};

const NAMED: Record<string, string> = {
  white: '#ffffff',
  black: '#000000',
  red: '#ff0000',
  green: '#008000',
  blue: '#0000ff',
  yellow: '#ffff00',
  orange: '#ffa500',
  pink: '#ffc0cb',
  purple: '#800080',
  brown: '#a52a2a',
  grey: '#808080',
  gray: '#808080',
};

/** Parse hex, rgb()/rgba() and a few named colours. Null means passthrough. */
export const parseColor = (color: string): Rgba | null => {
  const value = NAMED[color.trim().toLowerCase()] ?? color.trim();
  const hex = value.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = digits.split('').map((c) => c + c).join('');
    }
    if (digits.length !== 6 && digits.length !== 8) return null;
    return {
      r: parseInt(digits.slice(0, 2), 16),
      g: parseInt(digits.slice(2, 4), 16),
      b: parseInt(digits.slice(4, 6), 16),
      a: digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1,
    };
  }
  const rgb = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return {r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]), a: alpha};
  }
  return null;
};

const toHsl = ({r, g, b}: Rgba): [number, number, number] => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h =
    max === rn ? ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6
    : max === gn ? ((bn - rn) / d + 2) / 6
    : ((rn - gn) / d + 4) / 6;
  return [h, s, l];
};

const fromHsl = (h: number, s: number, l: number, a: number): Rgba => {
  const hue = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  if (s === 0) {
    const v = Math.round(l * 255);
    return {r: v, g: v, b: v, a};
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue(p, q, h + 1 / 3) * 255),
    g: Math.round(hue(p, q, h) * 255),
    b: Math.round(hue(p, q, h - 1 / 3) * 255),
    a,
  };
};

const css = ({r, g, b, a}: Rgba): string =>
  a >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;

const DELTAS: Record<ShadeStrength, {light: number; dark: number}> = {
  soft: {light: 0.07, dark: 0.06},
  normal: {light: 0.12, dark: 0.11},
  strong: {light: 0.17, dark: 0.16},
};

/** Light, base and dark stops derived from one base colour, same hue. */
export const shadeStops = (
  color: string,
  strength: ShadeStrength = 'normal',
): {light: string; base: string; dark: string} | null => {
  const parsed = parseColor(color);
  if (!parsed) return null;
  const [h, s, l] = toHsl(parsed);
  const {light, dark} = DELTAS[strength];
  return {
    light: css(fromHsl(h, Math.min(1, s * 1.02), Math.min(0.97, l + light), parsed.a)),
    base: css(parsed),
    dark: css(fromHsl(h, Math.min(1, s * 1.06), Math.max(0.03, l - dark), parsed.a)),
  };
};

export const lighten = (color: string, strength: ShadeStrength = 'normal'): string =>
  shadeStops(color, strength)?.light ?? color;

export const darken = (color: string, strength: ShadeStrength = 'normal'): string =>
  shadeStops(color, strength)?.dark ?? color;

const hash = (value: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
};

type Registered = {id: string; stops: {light: string; base: string; dark: string}; kind: ShadeKind};

// Deterministic ids: one definition per colour, strength and kind, shared by
// every instance. The cap keeps animated colour interpolation from growing
// the registry without bound; past it, colours fall back to solid.
const registry = new Map<string, Registered>();
const REGISTRY_CAP = 1024;

const isPassthrough = (color: string): boolean =>
  color === 'none' ||
  color === 'transparent' ||
  color === 'currentColor' ||
  color.startsWith('url(') ||
  color.includes('gradient(');

/**
 * SVG paint for a base colour: a gradient reference with the solid colour as
 * fallback. Use for `fill` and `stroke`. Render `<GradientDefs />` last in
 * the composition so the definitions exist.
 */
export const fillFor = (color: string | undefined, options: ShadeOptions = {}): string | undefined => {
  const {strength = 'normal', kind = 'linear', mode = 'gradient'} = options;
  if (mode === 'flat' || !color || isPassthrough(color)) return color;
  const stops = shadeStops(color, strength);
  if (!stops) return color;
  const key = `${color.toLowerCase()}|${strength}|${kind}`;
  const id = `gr-${hash(key)}`;
  if (!registry.has(id)) {
    if (registry.size >= REGISTRY_CAP) return color;
    registry.set(id, {id, stops, kind});
  }
  return `url(#${id}) ${color}`;
};

const GradientDef: React.FC<{entry: Registered}> = ({entry}) => {
  const stops = (
    <>
      <stop offset="0%" stopColor={entry.stops.light} />
      <stop offset="55%" stopColor={entry.stops.base} />
      <stop offset="100%" stopColor={entry.stops.dark} />
    </>
  );
  return entry.kind === 'radial' ? (
    <radialGradient id={entry.id} cx="35%" cy="30%" r="85%">
      {stops}
    </radialGradient>
  ) : (
    <linearGradient id={entry.id} x1="0" y1="0" x2="0.35" y2="1">
      {stops}
    </linearGradient>
  );
};

/**
 * Every gradient definition registered so far. Render it as the last element
 * of a composition, scene or sheet, inside the same SVG or as a sibling
 * overlay. Colours used after it in the tree fall back to solid for that
 * frame, so keep it last.
 */
export const GradientDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden="true">
    <defs>
      {[...registry.values()].map((entry) => (
        <GradientDef key={entry.id} entry={entry} />
      ))}
    </defs>
  </svg>
);

/**
 * Local alternative for a standalone component that cannot rely on a
 * composition-level `<GradientDefs />`: unique ids per instance via useId.
 * Call `fill` while building the tree and render `defs()` last inside it.
 */
export const useGradientScope = (mode: ShadeMode = 'gradient') => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const local = new Map<string, Registered>();
  return {
    fill: (color: string, options: ShadeOptions = {}): string => {
      const {strength = 'normal', kind = 'linear'} = options;
      if (mode === 'flat' || options.mode === 'flat' || !color || isPassthrough(color)) return color;
      const stops = shadeStops(color, strength);
      if (!stops) return color;
      const id = `gr-${uid}-${hash(`${color.toLowerCase()}|${strength}|${kind}`)}`;
      if (!local.has(id)) local.set(id, {id, stops, kind});
      return `url(#${id}) ${color}`;
    },
    defs: (): React.ReactNode => (
      <defs>
        {[...local.values()].map((entry) => (
          <GradientDef key={entry.id} entry={entry} />
        ))}
      </defs>
    ),
  };
};

/** CSS gradient string for HTML backgrounds and panels. */
export const cssGradient = (
  color: string | undefined,
  strength: ShadeStrength = 'normal',
  angle = 160,
  mode: ShadeMode = 'gradient',
): string | undefined => {
  if (mode === 'flat' || !color || isPassthrough(color)) return color;
  const stops = shadeStops(color, strength);
  if (!stops) return color;
  return `linear-gradient(${angle}deg, ${stops.light} 0%, ${stops.base} 55%, ${stops.dark} 100%)`;
};

/**
 * Gradient text style for HTML titles, captions and labels. Spread it into a
 * style object instead of setting `color`. Never combine it with a panel
 * background on the same element, because the text gradient replaces the
 * panel gradient; wrap the text in an inner span instead. Keep the strength soft so letter
 * shapes stay readable; pair with a drop-shadow filter, not text-shadow,
 * when the text needs a halo.
 */
export const textGradient = (
  color: string | undefined,
  strength: ShadeStrength = 'soft',
): React.CSSProperties => {
  if (!color || isPassthrough(color) || !parseColor(color)) return color ? {color} : {};
  return {
    backgroundImage: cssGradient(color, strength, 170),
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  };
};

/** Soft white highlight for balls, cups, screens and other glossy props. */
export const SoftHighlight: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  opacity?: number;
  rotate?: number;
}> = ({cx, cy, rx, ry, opacity = 0.35, rotate = -24}) => {
  const id = `gr-hl-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity={opacity} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} transform={`rotate(${rotate} ${cx} ${cy})`} />
    </g>
  );
};
