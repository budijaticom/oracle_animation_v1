// Single source of truth for design tokens.
// Change once, every video updates.

export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const FPS = 30;

// Inter is bundled via @fontsource/inter in src/lib/fonts.ts (works offline —
// no Google Fonts fetch at render time). The stack below is the fallback.
import {FONT_FAMILY} from './lib/fonts';

const SANS = `${FONT_FAMILY}, 'Helvetica Neue', 'Segoe UI', 'DejaVu Sans', sans-serif`;

export const theme = {
  fonts: {sans: SANS},
  colors: {
    bg: '#241c19',
    text: '#f2ecdc',
    textDim: 'rgba(242,236,220,0.64)',
    accent: '#d94a2b',
    accent2: '#e2a13b',
    ok: '#3b7d84',
    warn: '#e2a13b',
    panel: 'rgba(58,48,43,0.9)',
    panelBorder: 'rgba(242,236,220,0.14)',
    grid: 'rgba(242,236,220,0.05)',
  },
  shadows: {
    panel: '0 24px 64px rgba(0,0,0,0.45)',
  },
  radii: {panel: 24, pill: 999, card: 28},
  safeArea: {top: 72, bottom: 72, side: 72},
} as const;
