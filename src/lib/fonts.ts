import {loadFont} from '@remotion/google-fonts/Inter';

/**
 * Loads Inter once for the whole project (weights used across the toolkit).
 * Usage: import {FONT_FAMILY} from './lib/fonts' or via theme.fonts.sans.
 * To add/change weights, edit here — never load fonts in individual videos.
 */
const {fontFamily} = loadFont('normal', {
  weights: ['400', '500', '700', '800'],
  subsets: ['latin'],
});

export const FONT_FAMILY = fontFamily;
