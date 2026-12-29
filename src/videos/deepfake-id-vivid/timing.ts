import type {Narration} from '../../audio/types';
import {findPhrase} from '../../lib/kinetic-gen';
import narrationJson from '../../../public/narration/deepfake-id/narration.json';

export const narration = narrationJson as Narration;

/** Start (s) of a spoken phrase, searching from `after` seconds. Throws if absent. */
export const at = (phrase: string, after = 0) => {
  const from = narration.words.findIndex((w) => w.t0 >= after);
  const i = findPhrase(narration.words, phrase, Math.max(0, from));
  if (i === null) throw new Error(`deepfake-id-vivid: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

/** Rough lip movement: the mouth works while a word is being spoken. */
export const mouth = (t: number) =>
  narration.words.some((w) => t >= w.t0 && t <= w.t1) ? 0.25 + 0.6 * Math.abs(Math.sin(t * 17)) : 0;

export const T = {
  face: at('Wajahnya'),
  voice: at('suaranya'),
  lips: at('Bahkan'),
  but: at('Tapi'),
  never: at('tidak pernah'),
  name: at('Inilah'),
  how: at('Dengan bantuan'),
  soundToo: at('suara', at('Dengan bantuan')),
  asIf: at('seolah-olah'),
  goodUse: at('Teknologi ini'),
  creative: at('industri'),
  but2: at('Namun'),
  dangers: at('Deep', at('Namun')),
  news: at('berita'),
  fraud: at('penipuan'),
  slander: at('pencemaran'),
  opinion: at('hingga'),
  imagine: at('Bayangkan jika'),
  askMoney: at('meminta'),
  notThem: at('Padahal'),
  protect: at('Lalu'),
  step1: at('Jangan'),
  step2: at('Periksa'),
  step3: at('cari'),
  step4: at('verifikasi'),
  era: at('karena'),
  seeing: at('melihat', at('karena')),
  smart: at('Jadilah'),
  notJust: at('Bukan sekadar'),
};
