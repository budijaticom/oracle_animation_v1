// Single source of truth for design tokens.
// Change once, every video updates.

export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const FPS = 30;

// Inter is loaded via @remotion/google-fonts in src/lib/fonts.ts (works on a
// headless VPS, no system fonts required). The stack below is the fallback.
import {FONT_FAMILY} from './lib/fonts';

const SANS = `${FONT_FAMILY}, 'Helvetica Neue', 'Segoe UI', 'DejaVu Sans', sans-serif`;

export const theme = {
  fonts: {sans: SANS},
  colors: {
    bg: '#0a0f1e',
    text: '#f2f5fa',
    textDim: 'rgba(242,245,250,0.62)',
    accent: '#38bdf8',
    accent2: '#a78bfa',
    ok: '#34d399',
    warn: '#fbbf24',
    panel: 'rgba(16,22,38,0.78)',
    panelBorder: 'rgba(255,255,255,0.12)',
    grid: 'rgba(255,255,255,0.05)',
  },
  shadows: {
    panel: '0 24px 64px rgba(0,0,0,0.45)',
  },
  radii: {panel: 24, pill: 999, card: 28},
  safeArea: {top: 72, bottom: 72, side: 72},
} as const;
