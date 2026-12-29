/** KeyboardLayouts: kinetic typography / diagram video about QWERTY vs Dvorak.
 *  Data-only beats (content + say locks) → generateVideo → KineticKit.
 *  Voice: recorded narration (Indonesian), public/narration/keyboard/. */
import React from 'react';
import {Kinetic} from '../../components/primitives/KineticKit';
import type {Narration} from '../../audio/types';
import {FPS} from '../../theme';
import {generateVideo, type BeatSpec} from '../../lib/kinetic-gen';
import narrationJson from '../../../public/narration/keyboard/narration.json';
import {AlphabetKeys, DvorakHomeRow, QwertyKeys} from './diagrams';
import {manual, manualLook} from './style';

export const narration = narrationJson as Narration;

const SPEC: BeatSpec[] = [
  {
    clause: 0,
    label: 'Pertanyaan',
    no: '01 / 09',
    blocks: [
      {kind: 'kicker', text: 'Susunan keyboard', badge: '?', instant: true},
      {kind: 'head', text: 'QWERTY', size: 156, bg: true, rotate: -1.5, instant: true},
      {kind: 'head', text: 'BENAR-BENAR', size: 76, say: 'benar-benar', mt: 28},
      {kind: 'head', text: 'YANG TERBAIK?', size: 76, accent: true, say: 'terbaik?'},
    ],
  },
  {
    clause: [1, 3],
    label: 'Asal-usul',
    no: '02 / 09',
    blocks: [
      {kind: 'kicker', text: 'Awal mesin ketik', badge: '01', say: 'Ternyata'},
      {kind: 'head', text: 'BUKAN HANYA', size: 58, say: 'tidak hanya'},
      {kind: 'head', text: 'URUTAN ALFABET', size: 92, accent: true, say: 'susunan tombol', mt: 10},
      {kind: 'custom', render: <AlphabetKeys />, say: 'urutan alfabet', after: 0.15},
    ],
  },
  {
    clause: [4, 6],
    label: 'QWERTY',
    no: '03 / 09',
    blocks: [
      {kind: 'kicker', text: 'Abad ke-19', badge: '19', say: 'Kemudian'},
      {kind: 'head', text: 'CHRISTOPHER', size: 68, say: 'Christopher', mt: 24},
      {kind: 'head', text: 'LATHAM-SHOLES', size: 68, accent: true, say: 'Latham-Sholes'},
      {kind: 'custom', render: <QwertyKeys />, say: 'susunan QWERTY', after: 0.1},
      {kind: 'head', text: 'MASALAH MEKANIS', size: 76, bg: true, say: 'masalah mekanis', mt: 34},
    ],
  },
  {
    clause: [7, 9],
    label: 'Alternatif',
    no: '04 / 09',
    blocks: [
      {kind: 'head', text: 'CERITA BERLANJUT', size: 62, hollow: true, say: 'Namun', drift: [7, 0]},
      {kind: 'kicker', text: 'Tahun', badge: '1936', say: '1936', mt: 44, drift: [5, 2]},
      {kind: 'head', text: 'DVORAK', size: 150, accent: true, say: 'Dvorak', mt: 8, drift: [6, -1.2]},
      {kind: 'lines', say: 'layout keyboard', items: [{text: 'LAYOUT ALTERNATIF', size: 62}, {text: 'DIRANCANG LEBIH EFISIEN', size: 62, accent: true}], drift: [-1.5, 0]},
    ],
  },
  {
    clause: 10,
    label: 'Home row',
    no: '05 / 09',
    blocks: [
      {kind: 'kicker', text: 'Huruf sering dipakai', say: 'Huruf'},
      {kind: 'custom', render: <DvorakHomeRow />, say: 'ditempatkan', after: 0.1},
      {kind: 'head', text: 'LEBIH MUDAH', size: 86, accent: true, say: 'lebih mudah', mt: 24},
    ],
  },
  {
    clause: 11,
    label: 'Kenapa?',
    no: '06 / 09',
    layout: 'bleed',
    blocks: [
      {kind: 'kicker', text: 'Lalu...', say: 'Lalu'},
      {kind: 'head', text: 'KENAPA MASIH', size: 84, say: 'kenapa', mt: 30},
      {kind: 'head', text: 'QWERTY?', size: 204, accent: true, rotate: -2, say: 'masih', mt: 6, drift: [0.8, 0]},
    ],
  },
  {
    clause: [12, 15],
    label: 'Jawaban',
    no: '07 / 09',
    blocks: [
      {kind: 'head', text: 'BUKAN HANYA DESAIN', size: 70, say: 'teknologi'},
      {kind: 'head', text: '1 · KEBIASAAN', size: 58, say: 'Ada kebiasaan', mt: 40},
      {kind: 'head', text: '2 · STANDAR INDUSTRI', size: 58, say: 'standar industri', mt: 18},
      {kind: 'head', text: '3 · JUTAAN ORANG TERBIASA', size: 58, accent: true, say: 'jutaan orang', mt: 18},
    ],
  },
  {
    clause: 16,
    label: 'Intinya',
    no: '08 / 09',
    blocks: [
      {kind: 'head', text: 'JADI, MUNGKIN', size: 60, say: 'Jadi'},
      {kind: 'head', text: 'BUKAN SATU-SATUNYA', size: 76, say: 'bukan satu-satunya', mt: 24},
      {kind: 'head', text: 'PILIHAN TERBAIK', size: 76, accent: true, say: 'pilihan terbaik', mt: 6},
    ],
  },
  {
    clause: 17,
    hold: 4.2,
    label: 'Kesimpulan',
    no: '09 / 09',
    blocks: [
      {kind: 'head', text: 'TETAPI', size: 62, hollow: true, say: 'Tetapi', mt: 0},
      {kind: 'head', text: 'INILAH DESAIN', size: 72, say: 'inilah', mt: 6},
      {kind: 'head', text: 'QWERTY', size: 150, bg: true, rotate: -1.5, say: 'berhasil', mt: 20, drift: [9, -1.5]},
      {kind: 'head', text: 'STANDAR DUNIA', size: 94, accent: true, say: 'standar dunia', mt: 28, pulseOn: 'standar dunia', drift: [5, 1.5]},
    ],
  },
];

const {beats, sfx} = generateVideo({words: narration.words, beats: SPEC});

export const KEYBOARD_LAYOUTS_FRAMES = Math.ceil(beats[beats.length - 1].end * FPS);

export const KeyboardLayouts: React.FC = () => (
  <Kinetic
    beats={beats}
    palette={manual}
    look={manualLook}
    sfx={sfx}
    audio={narration.audio}
    words={narration.words}
  />
);
