import {deskLook, type KineticLook, type KineticPalette} from '../../components/primitives/KineticKit';
import {theme} from '../../theme';

/** Typewriter service manual: manila paper, black ink, one ribbon-red accent. */
export const manual: KineticPalette = {
  paper: '#e7dcc2',
  card: '#f5eedb',
  ink: '#1d1a14',
  accent: '#c8372c',
  accentBright: '#e2573f',
  inkSoft: 'rgba(29,26,20,0.55)',
  sans: theme.fonts.sans,
  S: (seconds) => Math.round(seconds * 30),
};

export const manualLook: KineticLook = {
  ...deskLook(manual),
  name: 'typewriter service manual',
  grid: {padTop: 236, padSide: 76, padBottom: 440, justify: 'center', align: 'left'},
  caption: {bottom: 380, textSize: 60},
};
