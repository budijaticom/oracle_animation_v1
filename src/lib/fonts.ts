/**
 * Loads Inter once for the whole project — bundled locally via @fontsource,
 * so renders work offline (no Google Fonts network fetch at render time).
 * Usage: import {FONT_FAMILY} from './lib/fonts' or via theme.fonts.sans.
 * To add/change weights, edit the imports here — never load fonts in
 * individual videos. Captions use weight 900; keep that import present.
 */
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import '@fontsource/inter/latin-900.css';

export const FONT_FAMILY = 'Inter';
