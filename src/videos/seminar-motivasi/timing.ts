import type {Narration} from '../../audio/types';
import {findPhrase} from '../../lib/kinetic-gen';
import narrationJson from '../../../public/narration/seminar-motivasi/narration.json';

export const narration = narrationJson as Narration;

/** Start (s) of a spoken phrase, searching from `after`. Throws if absent. */
export const at = (phrase: string, after = 0) => {
  const from = narration.words.findIndex((w) => w.t0 >= after);
  const i = findPhrase(narration.words, phrase, Math.max(0, from));
  if (i === null) throw new Error(`seminar-motivasi: phrase not in narration: ${phrase}`);
  return narration.words[i].t0;
};

export const T = {
  hook: 0,
  seminar: at('seminar motivasi'),
  bara: at('semangat membara'),
  siap: at('siap mengubah'),
  tapi: at('Tapi beberapa'),
  hari: at('beberapa hari'),
  biasa: at('semuanya kembali'),
  kembaliBiasa: at('kembali seperti biasa'),
  question: at('Lalu apakah'),
  penting: at('sebenarnya penting'),
  answer: at('Jawabannya bisa'),
  iya: at('bisa jadi iya'),
  bukan: at('Seminar motivasi bukanlah'),
  instan: at('kesuksesan secara instan'),
  tempat: at('Tapi tempat untuk'),
  perspektif: at('perspektif baru'),
  mendengar: at('mendengar pengalaman'),
  orangLain: at('pengalaman orang lain'),
  menyadari: at('menyadari potensi'),
  abaikan: at('kita abaikan'),
  namun: at('Namun ada'),
  ingat: at('perlu diingat'),
  motivasi: at('Motivasi hanya'),
  pintu: at('membuka pintu'),
  menentukan: at('Yang menentukan'),
  melangkah: at('akan melangkah'),
  tindakan: at('tindakan kita sendiri'),
  jadi: at('Jadi jangan'),
  sertifikat: at('sertifikat seminar'),
  kata: at('kata-kata inspiratif'),
  ambil: at('Ambil satu'),
  pelajaran: at('satu pelajaran'),
  terapkan: at('terapkan dalam'),
  kehidupan: at('dalam kehidupan'),
  lakukanKonsisten: at('lakukan secara konsisten'),
  konsisten: at('secara konsisten'),
  karena: at('Karena perubahan'),
  perubahan: at('perubahan hidup'),
  banyakseminar: at('seberapa banyak seminar'),
  ikuti: at('kita ikuti'),
  tetapi: at('Tetapi dari'),
  banyakhal: at('seberapa banyak hal'),
  lakukan: at('benar-benar kita lakukan'),
};

/** Rough lip movement from narration word spans. */
export const mouth = (t: number) =>
  narration.words.some((w) => t >= w.t0 && t <= w.t1) ? 0.2 + 0.6 * Math.abs(Math.sin(t * 16)) : 0;
